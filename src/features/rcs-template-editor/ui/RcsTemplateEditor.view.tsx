import { AlertCircle, ArrowLeft } from "lucide-react";
import {
  BUTTON_TEXT,
  RCS_EDITOR_TEXT as T,
  RCS_PREVIEW_TEXT,
  RCS_TEMPLATE_TYPE_LABELS,
} from "@/shared/config/constants";
import type { RcsTemplateType } from "@/shared/api/rcs-template";
import {
  Button,
  ConfirmationModal,
  Dropdown,
  TextField,
  TitleBar,
  type DropdownOption,
} from "@/shared/ui/reusablecomponent";
import { RCS_LIMITS } from "@/entities/rcs-template";
import { RcsSenderSelect } from "@/features/rcs-sender";
import { RcsPreview } from "@/widgets/rcs-preview";
import { useRcsTemplateEditor } from "../model/useRcsTemplateEditor";
import { ContentFields } from "./ContentFields";
import { LayoutFields } from "./LayoutFields";
import { CropperModal } from "./CropperModal";
import { SuggestionsSection } from "./SuggestionsSection";
import styles from "./RcsTemplateEditor.module.scss";

const TYPE_OPTIONS: DropdownOption[] = (
  Object.keys(RCS_TEMPLATE_TYPE_LABELS) as RcsTemplateType[]
).map((value) => ({
  value,
  label: RCS_TEMPLATE_TYPE_LABELS[value],
}));

export interface RcsTemplateEditorProps {
  /** Edit an existing template; omit to create. */
  templateId?: number;
}

/** Create / edit an RCS template with a live phone preview. */
export function RcsTemplateEditor({ templateId }: RcsTemplateEditorProps) {
  const e = useRcsTemplateEditor(templateId);

  if (e.loadError) {
    return (
      <p className={styles.errorBanner} role="alert">
        <AlertCircle size={16} aria-hidden /> {e.loadError}
      </p>
    );
  }

  return (
    <div className={styles.root}>
      <TitleBar
        title={e.isEdit ? T.editTitle : T.createTitle}
        leading={
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft size={16} />}
            aria-label={T.back}
            onClick={e.cancel}
          />
        }
      />

      {e.isLoading ? (
        <p className={styles.fieldHint}>{T.loading}</p>
      ) : (
        <div className={styles.layout}>
          <div className={styles.form}>
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>{T.sections.sender}</h3>
              <div data-field="senderProfile">
                <RcsSenderSelect
                  sender={e.sender}
                  required
                  disabled={e.isEdit}
                  errors={{
                    senderProfile: e.errors.senderProfile,
                    messageType: e.errors.messageType ?? e.errors.provider,
                  }}
                />
              </div>
              {e.noProvider && (
                <p className={styles.warningHint}>{T.noProviderForSelection}</p>
              )}
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>{T.sections.template}</h3>
              <div data-field="templateName">
                <TextField
                  label={T.templateName}
                  info={T.templateNameInfo}
                  placeholder={T.templateNamePlaceholder}
                  value={e.data.name}
                  onChange={e.setName}
                  maxLength={RCS_LIMITS.templateName}
                  required
                  readOnly={e.isEdit}
                  error={e.errors.templateName}
                />
              </div>
              <Dropdown
                label={T.templateType}
                options={TYPE_OPTIONS}
                value={e.data.type}
                onChange={(type) =>
                  type && e.setTemplateType(type as RcsTemplateType)
                }
                clearable={false}
                required
                disabled={e.isEdit}
                disabledReason={T.typeLocked}
              />
            </section>

            {(e.data.type === "rich_card" || e.data.type === "carousel") && (
              <section className={styles.section}>
                <div>
                  <h3 className={styles.sectionTitle}>{T.sections.layout}</h3>
                  <p className={styles.sectionSubtitle}>{T.layoutSubtitle}</p>
                </div>
                <LayoutFields editor={e} />
              </section>
            )}

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>{T.sections.content}</h3>
              <ContentFields editor={e} />
            </section>
          </div>

          <aside
            className={styles.previewColumn}
            aria-label={T.sections.preview}
          >
            <RcsPreview
              title={T.sections.preview}
              data={e.data}
              senderName={e.sender.profileName ?? RCS_PREVIEW_TEXT.untitled}
              className={styles.preview}
            />
          </aside>
        </div>
      )}

      {!e.isLoading && <SuggestionsSection editor={e} />}

      <footer className={styles.actions}>
        <div className={styles.actionButtons}>
          <Button
            variant="outline"
            onClick={e.cancel}
            disabled={e.isSubmitting}
            disabledReason={BUTTON_TEXT.busy}
          >
            {T.cancel}
          </Button>
          <Button
            onClick={e.requestSubmit}
            loading={e.isSubmitting}
            disabled={e.isLoading}
            disabledReason={BUTTON_TEXT.loading}
          >
            {e.isEdit ? T.update : T.submit}
          </Button>
        </div>
      </footer>

      <ConfirmationModal
        isOpen={e.confirmOpen}
        onClose={e.closeConfirm}
        onConfirm={e.submit}
        title={e.isEdit ? T.confirmEditTitle : T.confirmSubmitTitle}
        message={e.isEdit ? T.confirmEditMessage : T.confirmSubmitMessage}
        confirmLabel={e.isEdit ? T.update : T.submit}
      />
      <ConfirmationModal
        variant="discard"
        isOpen={e.discardOpen}
        onClose={e.closeDiscard}
        onConfirm={e.confirmDiscard}
      />
      <CropperModal
        request={e.media.crop}
        onCrop={e.media.completeCrop}
        onCancel={e.media.cancelCrop}
      />
    </div>
  );
}
