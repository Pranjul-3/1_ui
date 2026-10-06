import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { SenderStep } from "../sender/SenderStep";
import { useSenderFields } from "../sender/useSenderFields";
import { EditorSection } from "./EditorSection";
import senderStyles from "../sender/Sender.module.scss";
import styles from "../CampaignEditor.module.scss";

/**
 * Sender (WABA + numbers, or RCS profile + message type) and the approved template (warcs SenderDetailsForm),
 * as a step track: 1 → 2 → 3, each ✓ when filled; a step waits (dimmed) for the one before.
 */
export function SenderSection({ editor: e }: { editor: CampaignEditorState }) {
  const f = useSenderFields(e);
  return (
    <EditorSection
      section="sender"
      issues={e.issuesOf("sender")}
      locked={e.sectionsLocked}
      open={e.isSectionOpen("sender")}
      onOpenChange={(o) => e.setSectionOpen("sender", o)}
    >
      {!e.draft.channel ? (
        <p className={styles.notice}>{T.selectChannelFirst}</p>
      ) : (
        <div className={senderStyles.track}>
          <SenderStep index={1} done={f.firstDone} waiting={false}>
            {f.first}
          </SenderStep>
          <SenderStep index={2} done={f.secondDone} waiting={!f.firstDone}>
            {f.second}
          </SenderStep>
          <SenderStep
            index={3}
            done={f.templateDone}
            waiting={!f.senderReady}
            last
          >
            {f.template}
            {f.templateNotes}
          </SenderStep>
        </div>
      )}
    </EditorSection>
  );
}
