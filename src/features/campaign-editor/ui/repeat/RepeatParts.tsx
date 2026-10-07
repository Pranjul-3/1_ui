import type { ReactNode } from "react";
import { Plus, Repeat, Trash2 } from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import {
  campaignDraftActions as A,
  type CampaignDraftRepeat,
  type RepeatEnd,
} from "@/shared/slices";
import {
  Button,
  DateTimePicker,
  PillSelect,
  SegmentedControl,
  TextField,
  fromLocalDateTime,
} from "@/shared/ui/reusablecomponent";
import {
  MONTH_DATES,
  WEEK_DAYS,
  YEAR_MONTHS,
  intervalCountOf,
  repeatIssues,
} from "@/entities/campaign";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import styles from "../CampaignEditor.module.scss";

// Repeat campaign pieces: the picks (days / months / dates / custom dates), the end, the summary.

type Day = keyof typeof T.repeat.dayShort;
type Month = keyof typeof T.repeat.monthShort;
const ENDS: RepeatEnd[] = ["never", "after", "on"];

export interface RepeatPartProps {
  repeat: CampaignDraftRepeat;
  set: (patch: Partial<CampaignDraftRepeat>) => void;
}

export const useRepeat = (e: CampaignEditorState): RepeatPartProps => ({
  repeat: e.draft.repeat,
  set: (patch) => e.dispatch(A.repeatChanged(patch)),
});

/**
 * A small calendar-style card around a picker: label (+ required) on the left, "n selected · Clear" on
 * the right, the pills below.
 */
function PickCard({
  label,
  count,
  onClear,
  children,
}: {
  label: string;
  count: number;
  onClear: () => void;
  children: ReactNode;
}) {
  return (
    <div className={styles.pickCard}>
      <div className={styles.pickHead}>
        <span className={styles.fieldLabel}>
          {label}
          <span className={styles.required} aria-hidden>
            *
          </span>
        </span>
        {count > 0 && (
          <span className={styles.pickMeta}>
            {T.repeat.selected(count)}
            <button
              type="button"
              className={styles.pickClear}
              onClick={onClear}
              aria-label={T.repeat.clearLabel(label)}
            >
              {T.repeat.clear}
            </button>
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

/** Which days / months / dates (or the custom date list), for the chosen frequency. */
export function RepeatPicks({ repeat: r, set }: RepeatPartProps) {
  const months = (
    <PickCard
      label={T.repeat.months}
      count={r.months.length}
      onClear={() => set({ months: [] })}
    >
      <PillSelect
        ariaLabel={T.repeat.months}
        columns={12}
        columnsSm={6}
        layout="strip"
        options={YEAR_MONTHS.map((m) => ({
          value: m,
          label: T.repeat.monthShort[m as Month],
          title: T.repeat.monthNames[m as Month],
        }))}
        value={r.months}
        onChange={(v) => set({ months: v })}
      />
    </PickCard>
  );
  const dates = (
    <PickCard
      label={T.repeat.dates}
      count={r.dates.length}
      onClear={() => set({ dates: [] })}
    >
      <PillSelect
        ariaLabel={T.repeat.dates}
        columns={16}
        columnsSm={8}
        layout="tiles"
        options={MONTH_DATES.map((d) => ({
          value: String(d),
          label: String(d),
          title: T.repeat.dateTitle(d),
        }))}
        value={r.dates.map(String)}
        onChange={(v) => set({ dates: v.map(Number) })}
      />
    </PickCard>
  );

  // Weekly: the same full-width joined strip as the months (Mon … Sun).
  if (r.frequency === "weekly")
    return (
      <div className={styles.pickCards}>
        <PickCard
          label={T.repeat.days}
          count={r.days.length}
          onClear={() => set({ days: [] })}
        >
          <PillSelect
            ariaLabel={T.repeat.days}
            columns={7}
            layout="strip"
            options={WEEK_DAYS.map((d) => ({
              value: d,
              label: T.repeat.dayAbbr[d as Day],
              title: T.repeat.dayNames[d as Day],
            }))}
            value={r.days}
            onChange={(days) => set({ days })}
          />
        </PickCard>
      </div>
    );
  if (r.frequency === "monthly")
    return <div className={styles.pickCards}>{dates}</div>;
  // Yearly: the months strip, then the dates (both full width).
  if (r.frequency === "yearly")
    return (
      <div className={styles.pickCards}>
        {months}
        {dates}
      </div>
    );
  if (r.frequency === "custom") return <CustomDates repeat={r} set={set} />;
  return null;
}

/** Custom dates: a numbered list of date-times (same panel as Set batches). */
function CustomDates({ repeat: r, set }: RepeatPartProps) {
  return (
    <div className={styles.stack}>
      <span className={styles.fieldLabel}>
        {T.repeat.specific}
        <span className={styles.required} aria-hidden>
          *
        </span>
      </span>
      <div className={styles.batchList}>
        {r.specificDates.map((d, i) => (
          <div key={i} className={styles.repeatDateRow}>
            <span className={styles.batchNo}>{i + 1}</span>
            <DateTimePicker
              value={d}
              onChange={(v) =>
                set({
                  specificDates: r.specificDates.map((x, j) =>
                    j === i ? v : x,
                  ),
                })
              }
              min="now"
            />
            <Button
              variant="ghost"
              size="sm"
              className={styles.batchRemove}
              icon={<Trash2 size={15} />}
              aria-label={`${T.repeat.removeDate} ${i + 1}`}
              onClick={() =>
                set({
                  specificDates: r.specificDates.filter((_, j) => j !== i),
                })
              }
            />
          </div>
        ))}
        <div className={styles.batchListFoot}>
          <Button
            variant="ghost"
            size="sm"
            icon={<Plus size={14} />}
            onClick={() => set({ specificDates: [...r.specificDates, ""] })}
          >
            {T.repeat.addDate}
          </Button>
        </div>
      </div>
    </div>
  );
}

/** When it ends: the switch and its field side by side. */
export function RepeatEnds({ repeat: r, set }: RepeatPartProps) {
  return (
    <div className={styles.repeatEnds}>
      <div className={styles.stack}>
        <span className={styles.fieldLabel}>{T.repeat.ends}</span>
        <SegmentedControl
          ariaLabel={T.repeat.ends}
          fullWidth
          value={r.end}
          onChange={(end) => set({ end })}
          options={ENDS.map((x) => ({
            value: x,
            label: T.repeat.endOptions[x],
          }))}
        />
      </div>
      {r.end === "after" && (
        <TextField
          type="number"
          label={T.repeat.endsAfter}
          value={r.occurrences ? String(r.occurrences) : ""}
          onChange={(v) => set({ occurrences: Number(v) })}
          required
          name="repeat-occurrences"
        />
      )}
      {r.end === "on" && (
        <DateTimePicker
          label={T.repeat.endDate}
          value={r.endDate}
          onChange={(endDate) => set({ endDate })}
          min="now"
          required
        />
      )}
    </div>
  );
}

/** The plan in one line: "Every other week on Mon, Wed · ends after 3 times". */
export function RepeatSummary({ repeat }: { repeat: CampaignDraftRepeat }) {
  return (
    <p className={styles.repeatSummary}>
      <Repeat size={14} aria-hidden />
      <span>{summaryOf(repeat)}</span>
    </p>
  );
}

function summaryOf(r: CampaignDraftRepeat): string {
  const S = T.repeat.summary;
  if (repeatIssues(r, new Date()).length) return S.incomplete;
  const one = T.repeat.intervalUnit[r.frequency];
  const many = T.repeat.intervalUnits[r.frequency];
  const how =
    r.frequency === "custom"
      ? S.custom(r.specificDates.length)
      : S.every(intervalCountOf(r), one, many) +
        (r.frequency === "weekly"
          ? S.on(r.days.map((d) => T.repeat.dayAbbr[d as Day]).join(", "))
          : "") +
        (r.frequency === "yearly"
          ? S.inMonths(
              r.months.map((m) => T.repeat.monthShort[m as Month]).join(", "),
            )
          : "") +
        (r.frequency === "monthly" || r.frequency === "yearly"
          ? S.onDates(r.dates.join(", "))
          : "");
  const end =
    r.end === "never"
      ? S.never
      : r.end === "after"
        ? S.after(r.occurrences)
        : S.on_(fromLocalDateTime(r.endDate)?.toLocaleString() ?? "");
  return how + end;
}
