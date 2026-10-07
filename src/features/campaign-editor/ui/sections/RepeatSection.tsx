import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { SegmentedControl, TextField } from "@/shared/ui/reusablecomponent";
import { REPEAT_FREQUENCIES, canRepeat } from "@/entities/campaign";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { OptionRow } from "../parts/OptionRow";
import {
  RepeatEnds,
  RepeatPicks,
  RepeatSummary,
  useRepeat,
} from "../repeat/RepeatParts";
import { EditorSection } from "./EditorSection";
import styles from "../CampaignEditor.module.scss";

const INTERVALS = ["every", "alternate", "after"] as const;

/**
 * Repeat campaign (warcs recurrence): how often, on which days / dates / months, when it ends, and the
 * plan in one line. Everything is read from and written to Redux.
 */
export function RepeatSection({ editor: e }: { editor: CampaignEditorState }) {
  const part = useRepeat(e);
  const { repeat: r, set } = part;
  const one = T.repeat.intervalUnit[r.frequency];
  const many = T.repeat.intervalUnits[r.frequency];

  return (
    <EditorSection
      section="repeat"
      issues={e.issuesOf("repeat")}
      // Repeat needs a scheduled start (from Redux): locked while the schedule is "Send immediately".
      locked={e.sectionsLocked || !canRepeat(e.draft)}
      lockedReason={e.sectionsLocked ? undefined : T.repeat.needsSchedule}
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
                <div className={styles.repeatInterval}>
                  <SegmentedControl
                    ariaLabel={T.repeat.interval}
                    fullWidth
                    value={r.intervalType}
                    onChange={(intervalType) => set({ intervalType })}
                    options={INTERVALS.map((i) => ({
                      value: i,
                      label: T.repeat.intervalLabel(i, one, many),
                    }))}
                  />
                  {r.intervalType === "after" && (
                    <TextField
                      type="number"
                      value={r.intervalValue ? String(r.intervalValue) : ""}
                      onChange={(v) => set({ intervalValue: Number(v) })}
                      aria-label={T.repeat.everyN(many)}
                      placeholder="2"
                      name="repeat-interval"
                    />
                  )}
                </div>
              )}
              <RepeatPicks {...part} />
              <RepeatEnds {...part} />
              <RepeatSummary repeat={r} />
            </>
          }
        />
      </div>
    </EditorSection>
  );
}
