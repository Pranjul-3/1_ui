import { Plus, Trash2 } from "lucide-react";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import {
  campaignDraftActions as A,
  type RepeatEnd,
  type RepeatIntervalType,
} from "@/shared/slices";
import {
  Button,
  DateTimePicker,
  Dropdown,
  SegmentedControl,
  TextField,
} from "@/shared/ui/reusablecomponent";
import {
  MONTH_DATES,
  REPEAT_FREQUENCIES,
  WEEK_DAYS,
  YEAR_MONTHS,
} from "@/entities/campaign";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { OptionRow } from "../parts/OptionRow";
import { EditorSection } from "./EditorSection";
import styles from "../CampaignEditor.module.scss";

const INTERVALS: RepeatIntervalType[] = ["every", "alternate", "after"];
const ENDS: RepeatEnd[] = ["never", "after", "on"];

/** Repeat campaign (warcs recurrence): frequency, interval, what to repeat on, and when it ends. */
export function RepeatSection({ editor: e }: { editor: CampaignEditorState }) {
  const { draft, dispatch } = e;
  const r = draft.repeat;
  const set = (patch: Parameters<typeof A.repeatChanged>[0]) =>
    dispatch(A.repeatChanged(patch));

  return (
    <EditorSection
      section="repeat"
      issues={e.issuesOf("repeat")}
      locked={e.sectionsLocked}
      open={e.isSectionOpen("repeat")}
      onOpenChange={(o) => e.setSectionOpen("repeat", o)}
    >
      <div className={styles.options}>
        <OptionRow
          name="repeat"
          checked={r.enabled}
          onChange={(enabled) => set({ enabled })}
          title={T.repeat.toggle}
          hint={T.repeat.toggleHint}
          details={
            <>
              <div className={styles.stack}>
                <span className={styles.fieldLabel}>{T.repeat.frequency}</span>
                <SegmentedControl
                  ariaLabel={T.repeat.frequency}
                  fullWidth
                  value={r.frequency}
                  onChange={(frequency) => set({ frequency })}
                  options={REPEAT_FREQUENCIES.map((f) => ({
                    value: f,
                    label: T.repeat.frequencies[f],
                  }))}
                />
              </div>

              {r.frequency !== "custom" && (
                <div className={styles.grid2}>
                  <div className={styles.stack}>
                    <span className={styles.fieldLabel}>
                      {T.repeat.interval}
                    </span>
                    <SegmentedControl
                      ariaLabel={T.repeat.interval}
                      fullWidth
                      value={r.intervalType}
                      onChange={(intervalType) => set({ intervalType })}
                      options={INTERVALS.map((i) => ({
                        value: i,
                        label: T.repeat.intervals[i],
                      }))}
                    />
                  </div>
                  {r.intervalType === "after" && (
                    <TextField
                      type="number"
                      label={`${T.repeat.intervalValue} (${T.repeat.intervalUnits[r.frequency]})`}
                      value={String(r.intervalValue)}
                      onChange={(v) => set({ intervalValue: Number(v) })}
                      name="repeat-interval"
                    />
                  )}
                </div>
              )}

              {r.frequency === "weekly" && (
                <Dropdown
                  multiple
                  label={T.repeat.days}
                  placeholder={T.repeat.daysPlaceholder}
                  options={WEEK_DAYS.map((d) => ({
                    value: d,
                    label:
                      T.repeat.dayNames[d as keyof typeof T.repeat.dayNames],
                  }))}
                  value={r.days}
                  onChange={(days) => set({ days })}
                  required
                  name="repeat-days"
                />
              )}
              {r.frequency === "yearly" && (
                <Dropdown
                  multiple
                  label={T.repeat.months}
                  placeholder={T.repeat.monthsPlaceholder}
                  options={YEAR_MONTHS.map((m) => ({
                    value: m,
                    label:
                      T.repeat.monthNames[
                        m as keyof typeof T.repeat.monthNames
                      ],
                  }))}
                  value={r.months}
                  onChange={(months) => set({ months })}
                  required
                  name="repeat-months"
                />
              )}
              {(r.frequency === "monthly" || r.frequency === "yearly") && (
                <Dropdown
                  multiple
                  label={T.repeat.dates}
                  placeholder={T.repeat.datesPlaceholder}
                  options={MONTH_DATES.map((d) => ({
                    value: String(d),
                    label: String(d),
                  }))}
                  value={r.dates.map(String)}
                  onChange={(dates) =>
                    set({ dates: dates.map(Number).sort((a, b) => a - b) })
                  }
                  required
                  maxVisibleChips={6}
                  name="repeat-dates"
                />
              )}
              {r.frequency === "custom" && (
                <div className={styles.stack}>
                  <span className={styles.fieldLabel}>{T.repeat.specific}</span>
                  {r.specificDates.map((d, i) => (
                    <div key={i} className={styles.dateRow}>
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
                        icon={<Trash2 size={15} />}
                        aria-label={T.repeat.removeDate}
                        onClick={() =>
                          set({
                            specificDates: r.specificDates.filter(
                              (_, j) => j !== i,
                            ),
                          })
                        }
                      />
                    </div>
                  ))}
                  <div>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Plus size={14} />}
                      onClick={() =>
                        set({ specificDates: [...r.specificDates, ""] })
                      }
                    >
                      {T.repeat.addDate}
                    </Button>
                  </div>
                </div>
              )}

              <div className={styles.grid2}>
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
                    label={T.repeat.occurrences}
                    value={String(r.occurrences)}
                    onChange={(v) => set({ occurrences: Number(v) })}
                    name="repeat-occurrences"
                  />
                )}
                {r.end === "on" && (
                  <DateTimePicker
                    label={T.repeat.endDate}
                    value={r.endDate}
                    onChange={(endDate) => set({ endDate })}
                    min="now"
                  />
                )}
              </div>
            </>
          }
        />
      </div>
    </EditorSection>
  );
}
