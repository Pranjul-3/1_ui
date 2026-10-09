import {
  ArrowLeft,
  CalendarClock,
  FlaskConical,
  Rocket,
  Save,
} from "lucide-react";
import { isScheduledStart } from "@/entities/campaign";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import {
  Button,
  ConfirmationModal,
  TitleBar,
} from "@/shared/ui/reusablecomponent";
import {
  useCampaignEditor,
  type CampaignEditorTarget,
} from "../model/useCampaignEditor";
import { CampaignTemplatePreview } from "./CampaignTemplatePreview";
import { TestCampaignModal } from "./test/TestCampaignModal";
import { BatchingSection } from "./sections/BatchingSection";
import { DetailsSection } from "./sections/DetailsSection";
import { EditorReadOnlyContext } from "./sections/EditorSection";
import { RepeatSection } from "./sections/RepeatSection";
import { SettingsSection } from "./sections/SettingsSection";
import { RecipientsSection } from "./sections/RecipientsSection";
import { ScheduleSection } from "./sections/ScheduleSection";
import { SenderSection } from "./sections/SenderSection";
import { VariablesSection } from "./sections/VariablesSection";
import styles from "./CampaignEditor.module.scss";

export interface CampaignEditorProps {
  target: CampaignEditorTarget;
  /** Back to the list (cancel, or after saving / launching). */
  onClose: () => void;
}

/** Create, edit and clone page (like the RCS template editor): form + template preview, sticky actions. */
export function CampaignEditor({ target, onClose }: CampaignEditorProps) {
  const e = useCampaignEditor(target, onClose);
  // "Send immediately" → Launch; a scheduled start → Schedule (from Redux).
  const scheduled = isScheduledStart(e.draft);

  return (
    <div className={styles.root}>
      <TitleBar
        title={T.titles[target.mode]}
        leading={
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft size={16} />}
            aria-label={T.back}
            onClick={onClose}
          />
        }
      />

      {e.loadFailed ? (
        <p className={styles.state}>{T.loadFailed}</p>
      ) : e.isLoading ? (
        <p className={styles.state}>{T.loading}</p>
      ) : (
        // Form on the left, the chosen template's phone preview on the right (warcs NewCampaignPage).
        <div className={styles.layout}>
          <EditorReadOnlyContext.Provider value={e.readOnly}>
            <div className={styles.body}>
              <DetailsSection editor={e} />
              <RecipientsSection editor={e} />
              <SenderSection editor={e} />
              <VariablesSection editor={e} />
              <SettingsSection editor={e} />
              <BatchingSection editor={e} />
              <RepeatSection editor={e} />
              <ScheduleSection editor={e} />
            </div>
          </EditorReadOnlyContext.Provider>
          <aside className={styles.previewColumn}>
            <CampaignTemplatePreview sender={e.sender} />
          </aside>
        </div>
      )}

      {e.readOnly ? (
        <footer className={styles.actions}>
          <div className={styles.footer}>
            <span className={styles.readOnlyNote}>{T.readOnlyNote}</span>
            <Button variant="outline" onClick={onClose}>
              {T.back}
            </Button>
          </div>
        </footer>
      ) : (
        <footer className={styles.actions}>
          <div className={styles.footer}>
            {/* Test campaign (warcs): send to a few numbers first. Back (←) in the title bar leaves the page. */}
            <Button
              variant="outline"
              icon={<FlaskConical size={16} />}
              onClick={e.openTest}
              disabled={!e.canTest || e.isLoading || e.isSaving}
              disabledReason={e.isSaving ? T.saving : T.test.needs}
            >
              {T.test.button}
            </Button>
            <Button
              variant="outline"
              icon={<Save size={16} />}
              onClick={e.saveDraft}
              disabled={!e.canSaveDraft || e.isLoading}
              disabledReason={T.draftNeedsName}
              loading={e.isSaving}
            >
              {T.saveDraft}
            </Button>
            <Button
              icon={
                scheduled ? <CalendarClock size={16} /> : <Rocket size={16} />
              }
              onClick={e.requestLaunch}
              disabled={e.isLoading || e.isSaving}
              disabledReason={T.saving}
            >
              {scheduled ? T.scheduleAction : T.launch}
            </Button>
          </div>
        </footer>
      )}

      <TestCampaignModal editor={e} />

      <ConfirmationModal
        isOpen={e.confirmLaunch}
        onClose={e.closeLaunch}
        onConfirm={e.launch}
        title={scheduled ? T.scheduleTitle : T.launchTitle}
        message={
          scheduled
            ? T.scheduleMessage(e.draft.title)
            : T.launchMessage(e.draft.title)
        }
        confirmLabel={scheduled ? T.scheduleAction : T.confirmLaunch}
      />

      {/* Leaving with unsaved changes (Back, sidebar, breadcrumb, browser back): asks first. */}
      <ConfirmationModal
        variant="discard"
        isOpen={e.leaveBlocked}
        onClose={e.stayOnPage}
        onConfirm={e.leavePage}
      />
    </div>
  );
}
