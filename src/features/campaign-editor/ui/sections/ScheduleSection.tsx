import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { campaignDraftActions as A } from "@/shared/slices";
import { DateTimePicker, RadioGroup } from "@/shared/ui/reusablecomponent";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { EditorSection } from "./EditorSection";
import styles from "../CampaignEditor.module.scss";

/** Now, or a browser-local date and time. */
export function ScheduleSection({
  editor: e,
}: {
  editor: CampaignEditorState;
}) {
  const { draft, dispatch } = e;
  return (
    <EditorSection
      section="schedule"
      issues={e.issuesOf("schedule")}
      // Set batches: the earliest batch time is the start (warcs), so there is nothing to pick here.
      locked={e.sectionsLocked || draft.batching.method === "manual"}
      lockedReason={e.sectionsLocked ? undefined : T.batching.scheduleByBatches}
      open={e.isSectionOpen("schedule")}
      onOpenChange={(o) => e.setSectionOpen("schedule", o)}
    >
      <RadioGroup
        name="campaign-schedule"
        direction="horizontal"
        value={draft.schedule.startNow ? "now" : "later"}
        onChange={(value) =>
          dispatch(A.scheduleChanged({ startNow: value === "now" }))
        }
        options={[
          { value: "now", label: T.sendNow },
          { value: "later", label: T.sendLater },
        ]}
      />
      {!draft.schedule.startNow && (
        <div className={styles.grid2}>
          <DateTimePicker
            label={T.scheduleAt}
            value={draft.schedule.time}
            onChange={(time) => dispatch(A.scheduleChanged({ time }))}
            min="now"
            required
          />
        </div>
      )}
    </EditorSection>
  );
}
