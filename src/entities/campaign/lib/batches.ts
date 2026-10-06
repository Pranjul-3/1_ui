import type { CampaignBatch } from "@/shared/api/campaign";
import type {
  CampaignDraftBatching,
  CampaignDraftManualBatch,
  CampaignDraftState,
} from "@/shared/slices";
import {
  fromLocalDateTime,
  toLocalDateTime,
} from "@/shared/ui/reusablecomponent";
import { recipientCountOf, START_NOW_DELAY_MS } from "./rules";

// Batching (warcs BatchingManagement / batchGenerator): the batch list is always computed from the draft.

const pad = (n: number) => String(n).padStart(2, "0");

/** "HH:MM:SS" ↔ seconds. */
export const intervalToSeconds = (interval: string) => {
  const [h = 0, m = 0, s = 0] = interval.split(":").map(Number);
  return (h || 0) * 3600 + (m || 0) * 60 + (s || 0);
};
export const secondsToInterval = (seconds: number) =>
  `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(Math.floor(seconds % 60))}`;

/** When the campaign (and so the first batch) starts. */
export function startTimeOf(draft: CampaignDraftState, now: Date): Date {
  if (!draft.schedule.startNow) {
    const at = fromLocalDateTime(draft.schedule.time);
    if (at) return at;
  }
  return new Date(now.getTime() + START_NOW_DELAY_MS);
}

/** Split sizes: by count (even, remainder to the first ones) or by size (full batches + remainder). */
export function splitSizes(
  total: number,
  batching: Pick<CampaignDraftBatching, "splitBy" | "count" | "size">,
): number[] {
  if (total <= 0) return [];
  if (batching.splitBy === "size") {
    const size = Math.max(1, Math.floor(batching.size));
    const full = Math.floor(total / size);
    const rest = total % size;
    return [
      ...Array.from({ length: full }, () => size),
      ...(rest ? [rest] : []),
    ];
  }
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
    const times = batching.manual.map((b) => fromLocalDateTime(b.time));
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
      splitBy: "count",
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
        time: b.batch_schedule_time
          ? toLocalDateTime(new Date(b.batch_schedule_time))
          : "",
      })),
    };
  }
  return { ...base, method: "all" };
}

export function batchingIssues(
  draft: CampaignDraftState,
): Array<
  | "splitValue"
  | "interval"
  | "manualEmpty"
  | "manualSum"
  | "manualTime"
  | "manualOrder"
> {
  const { batching } = draft;
  const total = recipientCountOf(draft);
  const out: ReturnType<typeof batchingIssues> = [];
  if (batching.method === "split") {
    const value = batching.splitBy === "count" ? batching.count : batching.size;
    if (!(value >= 1) || (batching.splitBy === "count" && value > total))
      out.push("splitValue");
    if (intervalToSeconds(batching.interval) <= 0) out.push("interval");
  }
  if (batching.method === "manual") {
    if (!batching.manual.length) out.push("manualEmpty");
    else {
      if (batching.manual.reduce((n, b) => n + b.size, 0) !== total)
        out.push("manualSum");
      const times = batching.manual.map((b) => fromLocalDateTime(b.time));
      if (times.some((t) => !t)) out.push("manualTime");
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
