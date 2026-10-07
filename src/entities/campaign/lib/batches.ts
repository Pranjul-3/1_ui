import type { CampaignBatch } from "@/shared/api/campaign";
import type {
  CampaignDraftBatching,
  CampaignDraftManualBatch,
  CampaignDraftState,
} from "@/shared/slices";
import { fromLocalValue, utcToLocal } from "@/shared/lib";
import { recipientCountOf, START_NOW_DELAY_MS } from "./rules";

// Batching (warcs BatchingManagement / batchGenerator): the batch list is always computed from the draft.

const pad = (n: number) => String(n).padStart(2, "0");

/** "HH:MM:SS" ↔ seconds. */
/** At most this many batches (warcs): never more than the valid recipients either. */
export const BATCH_LIMIT = 10;
export const maxBatchesOf = (total: number) => Math.min(BATCH_LIMIT, total);

/** Longest gap between split batches: 29 d 23 h 59 min. */
export const BATCH_GAP_MAX_SECONDS = 29 * 86400 + 23 * 3600 + 59 * 60;

export const intervalToSeconds = (interval: string) => {
  const [h = 0, m = 0, s = 0] = interval.split(":").map(Number);
  return (h || 0) * 3600 + (m || 0) * 60 + (s || 0);
};
export const secondsToInterval = (seconds: number) =>
  `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(Math.floor(seconds % 60))}`;

/** When the campaign (and so the first batch) starts. */
export function startTimeOf(draft: CampaignDraftState, now: Date): Date {
  if (!draft.schedule.startNow) {
    const at = fromLocalValue(draft.schedule.time);
    if (at) return at;
  }
  return new Date(now.getTime() + START_NOW_DELAY_MS);
}

/** Split sizes: `count` even batches, the remainder going one each to the first ones. */
export function splitSizes(
  total: number,
  batching: Pick<CampaignDraftBatching, "count">,
): number[] {
  if (total <= 0) return [];
  const count = Math.min(Math.max(1, Math.floor(batching.count)), total);
  const base = Math.floor(total / count);
  const rest = total % count;
  return Array.from({ length: count }, (_, i) => base + (i < rest ? 1 : 0));
}

const batch = (
  index: number,
  size: number,
  offsetSeconds: number,
  method: CampaignBatch["method"],
  time?: string,
): CampaignBatch => ({
  batch_index: index + 1,
  batch_name: `batch${index + 1}`,
  batch_size: size,
  batch_schedule_interval: secondsToInterval(offsetSeconds),
  batches_type: index === 0 ? "initial" : "scheduled",
  method,
  ...(time ? { batch_schedule_time: time } : {}),
});

/** Set batches: the earliest batch time is when the campaign starts (warcs execution time). */
export function manualStartOf(
  draft: Pick<CampaignDraftState, "batching">,
): Date | null {
  const times = draft.batching.manual
    .map((b) => fromLocalValue(b.time))
    .filter((t): t is Date => !!t);
  return times.length
    ? new Date(Math.min(...times.map((t) => t.getTime())))
    : null;
}

/** The `batches` request field (warcs shapes for all / split / manual). */
export function batchesPayload(
  draft: CampaignDraftState,
  now: Date,
): CampaignBatch[] {
  const total = recipientCountOf(draft);
  const { batching } = draft;
  if (batching.method === "split") {
    const gap = intervalToSeconds(batching.interval);
    return splitSizes(total, batching).map((size, i) =>
      batch(i, size, i * gap, "split"),
    );
  }
  if (batching.method === "manual" && batching.manual.length) {
    const times = batching.manual.map((b) => fromLocalValue(b.time));
    const first = times[0]?.getTime() ?? startTimeOf(draft, now).getTime();
    return batching.manual.map((b, i) => {
      const t = times[i];
      return batch(
        i,
        b.size,
        t ? Math.max(0, (t.getTime() - first) / 1000) : 0,
        "manual",
        t?.toISOString(),
      );
    });
  }
  return [batch(0, total, 0, "all")];
}

/** Saved batches back into the draft. */
export function batchingFromPayload(
  batches: CampaignBatch[] | undefined,
  base: CampaignDraftBatching,
): CampaignDraftBatching {
  if (!batches?.length) return base;
  const method = batches[0].method ?? (batches.length > 1 ? "split" : "all");
  if (method === "split")
    return {
      ...base,
      method,
      count: batches.length,
      interval: batches[1]?.batch_schedule_interval ?? base.interval,
    };
  if (method === "manual") {
    return {
      ...base,
      method,
      manual: batches.map<CampaignDraftManualBatch>((b, i) => ({
        id: `batch-${i + 1}`,
        size: b.batch_size,
        time: b.batch_schedule_time ? utcToLocal(b.batch_schedule_time) : "",
      })),
    };
  }
  return { ...base, method: "all" };
}

export function batchingIssues(
  draft: CampaignDraftState,
  /** The moment Launch / Schedule is clicked. */
  now: Date,
): Array<
  | "splitValue"
  | "interval"
  | "intervalTooLong"
  | "manualEmpty"
  | "manualSum"
  | "manualZero"
  | "manualTooMany"
  | "manualTime"
  | "manualPast"
  | "manualOrder"
> {
  const { batching } = draft;
  const total = recipientCountOf(draft);
  const out: ReturnType<typeof batchingIssues> = [];
  if (batching.method === "split") {
    if (!(batching.count >= 2) || batching.count > maxBatchesOf(total))
      out.push("splitValue");
    const gap = intervalToSeconds(batching.interval);
    if (gap <= 0) out.push("interval");
    else if (gap > BATCH_GAP_MAX_SECONDS) out.push("intervalTooLong");
  }
  if (batching.method === "manual") {
    if (!batching.manual.length) out.push("manualEmpty");
    else {
      if (batching.manual.some((b) => b.size < 1)) out.push("manualZero");
      if (batching.manual.length > maxBatchesOf(total))
        out.push("manualTooMany");
      if (batching.manual.reduce((n, b) => n + b.size, 0) !== total)
        out.push("manualSum");
      const times = batching.manual.map((b) => fromLocalValue(b.time));
      if (times.some((t) => !t)) out.push("manualTime");
      // Every batch after the moment Schedule is clicked.
      else if (times.some((t) => t && t.getTime() <= now.getTime()))
        out.push("manualPast");
      else if (
        times.some(
          (t, i) =>
            i > 0 &&
            t &&
            times[i - 1] &&
            t.getTime() < (times[i - 1] as Date).getTime(),
        )
      )
        out.push("manualOrder");
    }
  }
  return out;
}
