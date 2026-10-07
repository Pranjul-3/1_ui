import { useState, type CSSProperties, type ReactNode } from "react";
import {
  CircleCheck,
  Clock,
  Layers,
  Minus,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import {
  CAMPAIGN_EDITOR_TEXT as T,
  DURATION_FIELD_TEXT,
} from "@/shared/config/constants";
import {
  campaignDraftActions as A,
  useToast,
  type BatchMethod,
} from "@/shared/slices";
import {
  Button,
  Chip,
  DateTimePicker,
  DurationField,
  SegmentedControl,
  TextField,
  fromLocalDateTime,
  toLocalDateTime,
} from "@/shared/ui/reusablecomponent";
import {
  intervalToSeconds,
  recipientCountOf,
  secondsToInterval,
  manualStartOf,
  maxBatchesOf,
  splitSizes,
  startTimeOf,
} from "@/entities/campaign";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { EditorSection } from "./EditorSection";
import styles from "../CampaignEditor.module.scss";

const METHODS: BatchMethod[] = ["all", "split", "manual"];
/** New manual batches start this long after the previous one. */
const NEXT_BATCH_GAP_MS = 30 * 60 * 1000;
/** Split needs at least this many valid recipients (and batches). */
const SPLIT_MIN = 2;
/** Up to this many batches the plan bar draws one segment each; above it, a plain bar. */
const BAR_SEGMENTS_MAX = 40;

/**
 * Batching (warcs BatchingManagement). Locked until the recipients have a count (from Redux);
 * split batches are computed from that count, never stored.
 */
export function BatchingSection({
  editor: e,
}: {
  editor: CampaignEditorState;
}) {
  const { draft, dispatch } = e;
  const { batching } = draft;
  const total = recipientCountOf(draft);
  const gap = intervalToSeconds(batching.interval);
  const start = startTimeOf(draft, new Date()).getTime();
  const toast = useToast();
  // At most 10 batches, or the valid recipients if fewer (warcs), for Split and Set batches.
  const maxBatches = maxBatchesOf(total);
  const setCount = (count: number) =>
    dispatch(
      A.batchingChanged({
        count: Math.min(Math.max(SPLIT_MIN, count), maxBatches),
      }),
    );
  // Typing is free (so "10" can be typed through "1"); the 2 … max rule applies on leaving the field.
  const typeCount = (v: string) =>
    dispatch(
      A.batchingChanged({ count: Math.max(0, Math.floor(Number(v)) || 0) }),
    );
  const checkCount = () => {
    if (batching.count < SPLIT_MIN) {
      toast.error(T.batching.tooFewBatches);
      setCount(SPLIT_MIN);
    } else if (batching.count > maxBatches) {
      toast.error(T.batching.tooManyBatches(maxBatches));
      setCount(SPLIT_MIN);
    }
  };

  // Another method: batching starts over (Redux); Set batches opens with one batch of everyone, now.
  const chooseMethod = (method: BatchMethod) =>
    method !== batching.method &&
    dispatch(
      A.batchMethodChosen({
        method,
        total,
        time: toLocalDateTime(new Date()),
      }),
    );

  // Set batches: never more than the valid recipients in total (worked out from Redux).
  const assigned = batching.manual.reduce((n, b) => n + b.size, 0);
  const remaining = total - assigned;
  // Typing is free (a cleared box or a half-typed number is fine); the rules apply on leaving the field.
  const typeSize = (id: string, v: string) =>
    dispatch(
      A.manualBatchChanged({
        id,
        patch: { size: Math.max(0, Math.floor(Number(v)) || 0) },
      }),
    );
  // Leaving the field: at least 1, and never more than the valid recipients left for this batch.
  const checkSize = (id: string) => {
    const batch = batching.manual.find((b) => b.id === id);
    if (!batch) return;
    const max = total - (assigned - batch.size);
    const size =
      batch.size < 1
        ? (toast.error(T.batching.atLeastOne), 1)
        : batch.size > max
          ? (toast.error(T.batching.overAssigned(max)), Math.max(1, max))
          : batch.size;
    if (size !== batch.size)
      dispatch(A.manualBatchChanged({ id, patch: { size } }));
  };
  // Add batch: takes the recipients left; if everyone is assigned, takes half of the largest batch.
  const largest = batching.manual.reduce<
    (typeof batching.manual)[number] | undefined
  >((big, b) => (!big || b.size > big.size ? b : big), undefined);
  const splittable = largest && largest.size >= 2 ? largest : undefined;
  const atLimit = batching.manual.length >= maxBatches;
  const addBatch = () => {
    const last = batching.manual[batching.manual.length - 1];
    const lastTime = last
      ? (fromLocalDateTime(last.time)?.getTime() ?? Date.now())
      : Date.now();
    let size = remaining;
    if (size <= 0 && splittable) {
      size = Math.floor(splittable.size / 2);
      dispatch(
        A.manualBatchChanged({
          id: splittable.id,
          patch: { size: splittable.size - size },
        }),
      );
    }
    dispatch(
      A.manualBatchAdded({
        id: `batch-${Date.now().toString(36)}`,
        size,
        time: toLocalDateTime(
          new Date(lastTime + (last ? NEXT_BATCH_GAP_MS : 0)),
        ),
      }),
    );
  };

  return (
    <EditorSection
      section="batching"
      locked={e.sectionsLocked || total === 0}
      lockedReason={e.sectionsLocked ? undefined : T.batching.needsRecipients}
      open={e.isSectionOpen("batching")}
      onOpenChange={(o) => e.setSectionOpen("batching", o)}
      // What every method splits: the valid count (contacts for a phonebook), in the header.
      aside={
        total > 0 && (
          <Chip
            size="sm"
            tone="neutral"
            icon={<CircleCheck size={12} />}
            label={T.batching.validChip(total)}
            tooltip={T.batching.validChipTitle}
          />
        )
      }
    >
      <SegmentedControl
        ariaLabel={T.batching.method}
        fullWidth
        value={batching.method}
        onChange={chooseMethod}
        options={METHODS.map((m) => ({
          value: m,
          label: T.batching.methods[m],
          tooltip: T.batching.methodHints[m],
          // Split needs 2+ valid recipients (from Redux); the reason replaces the hint.
          disabled: m === "split" && total < SPLIT_MIN,
          disabledReason: T.batching.splitNeedsTwo,
        }))}
      />

      {/* All at once: the one batch, as a small plan card. */}
      {batching.method === "all" && (
        <BatchPlan
          stats={[
            { icon: <Layers size={14} />, label: T.batching.batchName(1) },
            {
              icon: <Users size={14} />,
              label: T.batching.recipientsStat(total),
            },
            { icon: <Clock size={14} />, label: T.batching.startsWithCampaign },
          ]}
          batches={[
            {
              name: T.batching.batchName(1),
              size: total,
              time: new Date(start).toLocaleString(),
            },
          ]}
        />
      )}

      {/* Split: only the number of batches (stepper) and the gap (presets); a plan card, never a table. */}
      {batching.method === "split" && (
        <>
          {/* Number of batches + gap together in one panel. */}
          <div className={styles.splitPanel}>
            <div className={styles.stack}>
              <span className={styles.fieldLabel}>
                {T.batching.countLabel}
                <span className={styles.required} aria-hidden>
                  *
                </span>
              </span>
              <div className={styles.stepper}>
                <Button
                  variant="outline"
                  icon={<Minus size={14} />}
                  aria-label={T.batching.fewer}
                  onClick={() => setCount(batching.count - 1)}
                  disabled={batching.count <= 2}
                  disabledReason={T.batching.countRange(maxBatches)}
                />
                <TextField
                  type="number"
                  value={batching.count ? String(batching.count) : ""}
                  onChange={typeCount}
                  onBlur={checkCount}
                  aria-label={T.batching.countLabel}
                  name="batch-split-value"
                />
                <Button
                  variant="outline"
                  icon={<Plus size={14} />}
                  aria-label={T.batching.more}
                  onClick={() => setCount(batching.count + 1)}
                  disabled={batching.count >= maxBatches}
                  disabledReason={T.batching.batchLimit(maxBatches)}
                />
              </div>
            </div>
            <DurationField
              label={T.batching.gap}
              value={gap}
              onChange={(seconds) =>
                dispatch(
                  A.batchingChanged({ interval: secondsToInterval(seconds) }),
                )
              }
              required
              name="batch-gap"
            />
          </div>
          <SplitPlan draft={draft} start={start} gap={gap} />
        </>
      )}

      {/* Set batches: one card per batch (size + start), add while recipients are left. */}
      {batching.method === "manual" && (
        <>
          {/* One header for all rows, then a slim row per batch: (n) | recipients | starts at | ×. */}
          <div className={styles.batchList}>
            <div className={styles.batchHead} aria-hidden>
              <span>{T.batching.batchColumn}</span>
              <span>{T.batching.batchSize}</span>
              <span>{T.batching.batchTime}</span>
              <span />
            </div>
            {batching.manual.map((b, i) => (
              <div key={b.id} className={styles.batchRow}>
                <span
                  className={styles.batchNo}
                  title={T.batching.batchName(i + 1)}
                >
                  {i + 1}
                </span>
                <TextField
                  type="number"
                  value={b.size ? String(b.size) : ""}
                  onChange={(v) => typeSize(b.id, v)}
                  onBlur={() => checkSize(b.id)}
                  aria-label={`${T.batching.batchName(i + 1)} · ${T.batching.batchSize}`}
                  name={`batch-size-${i}`}
                />
                <DateTimePicker
                  value={b.time}
                  onChange={(time) =>
                    dispatch(
                      A.manualBatchChanged({ id: b.id, patch: { time } }),
                    )
                  }
                  // Not before the previous batch (the first: not in the past).
                  min={
                    (i > 0 && fromLocalDateTime(batching.manual[i - 1].time)) ||
                    "now"
                  }
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className={styles.batchRemove}
                  icon={<Trash2 size={15} />}
                  aria-label={`${T.batching.removeBatch} ${i + 1}`}
                  onClick={() => dispatch(A.manualBatchRemoved(b.id))}
                  disabled={batching.manual.length <= 1}
                  disabledReason={T.batching.keepOne}
                />
              </div>
            ))}
            <div className={styles.batchListFoot}>
              <Button
                variant="ghost"
                size="sm"
                icon={<Plus size={14} />}
                onClick={addBatch}
                disabled={atLimit || (remaining <= 0 && !splittable)}
                disabledReason={
                  atLimit
                    ? T.batching.batchLimit(maxBatches)
                    : T.batching.allAssigned
                }
              >
                {T.batching.addBatch}
              </Button>
            </div>
          </div>
          <BatchPlan
            stats={[
              {
                icon: <Layers size={14} />,
                label: T.batching.batchesStat(batching.manual.length),
              },
              {
                icon: <Users size={14} />,
                label: T.batching.recipientsStat(assigned),
              },
              {
                icon: <Clock size={14} />,
                label: T.batching.startsAt(
                  manualStartOf(draft)?.toLocaleString() ?? "—",
                ),
              },
            ]}
            batches={batching.manual.map((b, i) => ({
              name: T.batching.batchName(i + 1),
              size: b.size,
              time: fromLocalDateTime(b.time)?.toLocaleString() ?? "—",
            }))}
          />
        </>
      )}
    </EditorSection>
  );
}

interface PlanStat {
  icon: ReactNode;
  label: string;
}

interface PlanBatch {
  name: string;
  size: number;
  time: string;
}

/**
 * The plan card: a few stats, a slim bar (one segment per batch) and optional first / last start times.
 * Hovering the bar shows that batch: name, recipients and when it runs. Works for any number of batches:
 * the hovered batch comes from the pointer position, so nothing is rendered per batch.
 */
function BatchPlan({
  stats,
  batches,
  times,
}: {
  stats: PlanStat[];
  batches: PlanBatch[];
  times?: { first: string; last: string };
}) {
  // Hover is view-only, so it stays local (never in the draft).
  const [hover, setHover] = useState<number | null>(null);
  const count = batches.length;
  const hovered = hover === null ? null : batches[hover];
  return (
    <section className={styles.plan} aria-label={T.batching.plan}>
      <div className={styles.planStats}>
        {stats.map((st) => (
          <span key={st.label} className={styles.planStat}>
            {st.icon}
            {st.label}
          </span>
        ))}
      </div>
      <div
        className={styles.planTrack}
        onMouseMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const i = Math.floor(
            ((event.clientX - box.left) / box.width) * count,
          );
          setHover(Math.min(Math.max(0, i), count - 1));
        }}
        onMouseLeave={() => setHover(null)}
      >
        <div
          className={styles.planBar}
          data-plain={count > BAR_SEGMENTS_MAX || undefined}
          style={{ "--segments": count } as CSSProperties}
          aria-hidden
        />
        {hovered && hover !== null && (
          <>
            <span
              className={styles.planMark}
              style={
                {
                  left: `${(hover / count) * 100}%`,
                  width: `${100 / count}%`,
                } as CSSProperties
              }
              aria-hidden
            />
            <span
              className={styles.planTip}
              role="tooltip"
              data-side={
                hover < count / 4
                  ? "start"
                  : hover >= (count * 3) / 4
                    ? "end"
                    : undefined
              }
              style={{ left: `${((hover + 0.5) / count) * 100}%` }}
            >
              <span>
                <Layers size={12} />
                <strong>{hovered.name}</strong>
              </span>
              <span>
                <Users size={12} />
                {T.batching.recipientsStat(hovered.size)}
              </span>
              <span>
                <Clock size={12} />
                {hovered.time}
              </span>
            </span>
          </>
        )}
      </div>
      {times && (
        <div className={styles.planTimes}>
          <span>
            {T.batching.firstAt} · <strong>{times.first}</strong>
          </span>
          <span>
            {T.batching.lastAt} · <strong>{times.last}</strong>
          </span>
        </div>
      )}
    </section>
  );
}

/** Split summary from the draft: any number of batches fits in the same small card. */
function SplitPlan({
  draft,
  start,
  gap,
}: {
  draft: CampaignEditorState["draft"];
  start: number;
  gap: number;
}) {
  const sizes = splitSizes(recipientCountOf(draft), draft.batching);
  if (!sizes.length) return null;
  const at = (i: number) => new Date(start + i * gap * 1000).toLocaleString();
  return (
    <BatchPlan
      stats={[
        {
          icon: <Layers size={14} />,
          label: T.batching.batchesStat(sizes.length),
        },
        {
          icon: <Users size={14} />,
          label: T.batching.sizeStat(Math.min(...sizes), Math.max(...sizes)),
        },
        {
          icon: <Clock size={14} />,
          label: T.batching.everyStat(DURATION_FIELD_TEXT.format(gap)),
        },
      ]}
      batches={sizes.map((size, i) => ({
        name: T.batching.batchName(i + 1),
        size,
        time: at(i),
      }))}
      times={{ first: at(0), last: at(sizes.length - 1) }}
    />
  );
}
