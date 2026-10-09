import { useState, type CSSProperties, type ReactNode } from "react";
import { Clock, Layers, Users } from "lucide-react";
import {
  CAMPAIGN_EDITOR_TEXT as T,
  DURATION_FIELD_TEXT,
} from "@/shared/config/constants";
import { recipientCountOf, splitSizes } from "@/entities/campaign";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import styles from "../CampaignEditor.module.scss";

// The batching plan card (stats + a bar with one segment per batch, hover for details).

/** Up to this many batches the plan bar draws one segment each; above it, a plain bar. */
const BAR_SEGMENTS_MAX = 40;

export interface PlanStat {
  icon: ReactNode;
  label: string;
}

export interface PlanBatch {
  name: string;
  size: number;
  time: string;
}

/**
 * The plan card: a few stats, a slim bar (one segment per batch) and optional first / last start times.
 * Hovering the bar shows that batch: name, recipients and when it runs. Works for any number of batches:
 * the hovered batch comes from the pointer position, so nothing is rendered per batch.
 */
export function BatchPlan({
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
export function SplitPlan({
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
