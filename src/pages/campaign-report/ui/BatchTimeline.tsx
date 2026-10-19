import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Trophy } from "lucide-react";
import {
  CAMPAIGN_LIST_TEXT as L,
  CAMPAIGN_REPORT_TEXT as T,
} from "@/shared/config/constants";
import {
  Button,
  FilterTabs,
  NameChip,
  RingGauge,
  Tooltip,
  type ChipTone,
} from "@/shared/ui/reusablecomponent";
import {
  FOCUS_KEEP_ATTR,
  formatCount,
  formatPercent,
  useClearOnClickAway,
  useMediaQuery,
} from "@/shared/lib";
import { CAMPAIGN_STATUS_TONES, campaignStatusKey } from "@/entities/campaign";
import { BELOW_MD_QUERY } from "@/shared/config/breakpoints";
import type { BatchLine } from "./CampaignReportPage.hook";
import {
  OVERVIEW_FROM,
  PHONE_BATCHES,
  SCROLL_STEP,
} from "./campaignReport.config";
import styles from "./BatchTimeline.module.scss";

type Part = keyof typeof T.segments;

const PARTS: { id: Part; tone: ChipTone }[] = [
  { id: "read", tone: "teal" },
  { id: "unread", tone: "success" },
  { id: "failed", tone: "danger" },
  { id: "awaited", tone: "warning" },
];

const partValue = (b: BatchLine, part: Part) =>
  part === "unread" ? Math.max(0, b.delivered - b.read) : b[part];

const readRate = (b: BatchLine) => (b.delivered > 0 ? b.read / b.delivered : 0);

/** One stop on the timeline: a ring of read / unread / failed / awaited and its numbers. */
function BatchStep({
  batch,
  best,
  focus,
  onFocus,
}: {
  batch: BatchLine;
  best: boolean;
  /** The part focused in this batch (from the legend = every batch, from its ring = this one only). */
  focus: Part | null;
  onFocus: (part: Part | null) => void;
}) {
  const key = campaignStatusKey(batch.status);
  const readPct = formatPercent(batch.read, batch.delivered);
  const empty = batch.submitted === 0;
  return (
    <li className={styles.step} data-state={key} data-batch-id={batch.id}>
      <RingGauge
        size={88}
        thickness={9}
        active={key === "running" && !focus}
        selected={focus}
        onSelect={(id) => onFocus(id as Part | null)}
        center={
          empty ? "—" : focus ? formatCount(partValue(batch, focus)) : readPct
        }
        badge={
          !empty && focus
            ? formatPercent(partValue(batch, focus), batch.submitted)
            : undefined
        }
        caption={empty ? T.waiting : focus ? T.segments[focus] : T.readCaption}
        ariaLabel={T.batchRing(batch.batch, readPct)}
        segments={PARTS.map((p) => ({
          id: p.id,
          label: T.segments[p.id],
          value: partValue(batch, p.id),
          tone: p.tone,
        }))}
      />
      <div className={styles.info}>
        {/* Name centred; its status is the dot in front (in the status colour, name on hover). */}
        <NameChip
          label={batch.batch}
          badge={{
            text: L.statuses[key].charAt(0),
            tone: CAMPAIGN_STATUS_TONES[key],
            tooltip: L.statuses[key],
            pulse: key === "running",
          }}
        />
        <span className={styles.count}>
          <strong>{formatCount(batch.submitted)}</strong>
          <small>{T.submittedWord}</small>
        </span>
        {!empty && (
          <ul className={styles.stats} data-focused={focus ? true : undefined}>
            {PARTS.map((p) => (
              <li
                key={p.id}
                data-tone={p.tone}
                data-selected={p.id === focus || undefined}
                // Same as its ring slice: highlights this part in this batch only.
                onClick={() => onFocus(p.id === focus ? null : p.id)}
                {...{ [FOCUS_KEEP_ATTR]: true }}
              >
                <strong>{formatCount(partValue(batch, p.id))}</strong>
                <small>{T.segments[p.id]}</small>
              </li>
            ))}
          </ul>
        )}
        {best && (
          <span className={styles.best}>
            <Trophy size={12} aria-hidden /> {T.bestBatch}
          </span>
        )}
      </div>
    </li>
  );
}

/**
 * The batches as a timeline of rings. A legend colour focuses that part in every batch (to compare them);
 * a slice of one ring focuses it in that batch only. A click anywhere else clears it. Many batches: it scrolls sideways with ‹ › and an overview strip; on phones it is
 * vertical and shows the first few until "Show all".
 */
export function BatchTimeline({ batches }: { batches: BatchLine[] }) {
  // batchId null = every batch (legend); otherwise only that batch (its ring).
  const [focus, setFocus] = useState<{
    part: Part;
    batchId: string | null;
  } | null>(null);
  const [showAll, setShowAll] = useState(false);
  const allFocus = focus && focus.batchId === null ? focus.part : null;
  const focusOf = (id: string) =>
    focus && (focus.batchId === null || focus.batchId === id)
      ? focus.part
      : null;
  const rail = useRef<HTMLOListElement>(null);
  const root = useRef<HTMLDivElement>(null);
  // A click anywhere but a ring slice or a legend pill clears the focus.
  useClearOnClickAway(root, focus !== null, () => setFocus(null));
  const phone = useMediaQuery(BELOW_MD_QUERY);

  const sent = batches.filter((b) => b.submitted > 0);
  const bestId =
    sent.length > 1
      ? sent.reduce((a, b) => (readRate(b) > readRate(a) ? b : a)).id
      : null;
  const shown = phone && !showAll ? batches.slice(0, PHONE_BATCHES) : batches;
  const totals = Object.fromEntries(
    PARTS.map((p) => [
      p.id,
      batches.reduce((n, b) => n + partValue(b, p.id), 0),
    ]),
  ) as Record<Part, number>;

  const scroll = (dir: 1 | -1) =>
    rail.current?.scrollBy({
      left: dir * rail.current.clientWidth * SCROLL_STEP,
      behavior: "smooth",
    });
  const jumpTo = (id: string) =>
    rail.current
      ?.querySelector(`[data-batch-id="${CSS.escape(id)}"]`)
      ?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });

  return (
    <div className={styles.root} ref={root}>
      {/* Legend = the same four colours; click one to focus it in every ring. */}
      <FilterTabs<Part>
        variant="pills"
        clearable
        ariaLabel={T.legend}
        maxVisible={PARTS.length}
        value={allFocus}
        onChange={(part) => setFocus(part ? { part, batchId: null } : null)}
        tabs={PARTS.map((p) => ({
          value: p.id,
          label: T.segments[p.id],
          tone: p.tone,
          count: totals[p.id],
        }))}
      />

      {/* Many batches: a strip of small squares (shade = read rate) to jump to one. */}
      {!phone && batches.length >= OVERVIEW_FROM && (
        <div className={styles.overview} role="group" aria-label={T.overview}>
          {batches.map((b) => (
            <Tooltip
              key={b.id}
              content={T.overviewItem(
                b.batch,
                formatPercent(b.read, b.delivered),
              )}
            >
              <button
                type="button"
                className={styles.cell}
                data-state={campaignStatusKey(b.status)}
                style={{ opacity: b.submitted ? 0.35 + readRate(b) * 0.65 : 1 }}
                aria-label={b.batch}
                onClick={() => jumpTo(b.id)}
              />
            </Tooltip>
          ))}
        </div>
      )}

      <div className={styles.frame}>
        {!phone && batches.length >= OVERVIEW_FROM && (
          <button
            type="button"
            className={styles.arrow}
            data-side="left"
            aria-label={T.scrollBack}
            onClick={() => scroll(-1)}
          >
            <ChevronLeft size={18} />
          </button>
        )}
        <ol className={styles.timeline} ref={rail}>
          {shown.map((b) => (
            <BatchStep
              key={b.id}
              batch={b}
              best={b.id === bestId}
              focus={focusOf(b.id)}
              onFocus={(part) =>
                setFocus(part ? { part, batchId: b.id } : null)
              }
            />
          ))}
        </ol>
        {!phone && batches.length >= OVERVIEW_FROM && (
          <button
            type="button"
            className={styles.arrow}
            data-side="right"
            aria-label={T.scrollNext}
            onClick={() => scroll(1)}
          >
            <ChevronRight size={18} />
          </button>
        )}
      </div>

      {phone && batches.length > PHONE_BATCHES && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAll((v) => !v)}
        >
          {showAll ? T.showFewerBatches : T.showAllBatches(batches.length)}
        </Button>
      )}
    </div>
  );
}
