import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { campaignDraftActions as A, useToast } from "@/shared/slices";
import { Dropdown } from "@/shared/ui/reusablecomponent";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import { EditorSection } from "./EditorSection";
import styles from "../CampaignEditor.module.scss";

/** Sender (WABA + numbers, or RCS profile + message type) and the approved template (warcs SenderDetailsForm). */
export function SenderSection({ editor: e }: { editor: CampaignEditorState }) {
  const { draft, dispatch, sender: s } = e;
  const toast = useToast();

  // A saved campaign keeps its template even if the list does not return it any more.
  const templateOptions = s.templates.map((t) => ({ value: String(t.id), label: t.template_name }));
  if (draft.template.id && !templateOptions.some((o) => o.value === draft.template.id)) templateOptions.unshift({ value: draft.template.id, label: draft.template.name });
  const chooseTemplate = (id: string | null) => {
    const template = s.templates.find((t) => String(t.id) === id);
    if (!id || !template) return void dispatch(A.templateCleared());
    dispatch(A.templateChosen({ id, name: template.template_name, slots: template.variable_details ?? [] }));
  };

  /** Several numbers only when all are unlimited; otherwise the newest pick replaces the others. */
  const pickPhones = (values: string[]) => {
    if (values.length > 1 && !s.allowsMany(values)) {
      toast.info(T.phoneLimited);
      return dispatch(A.senderChanged({ phoneNumbers: values.slice(-1) }));
    }
    dispatch(A.senderChanged({ phoneNumbers: values }));
  };

  return (
    <EditorSection section="sender" issues={e.issuesOf("sender")} locked={e.sectionsLocked}>
      {!draft.channel && <p className={styles.notice}>{T.selectChannelFirst}</p>}

      {draft.channel === "whatsapp" && (
        <div className={styles.grid2}>
          <Dropdown
            label={T.waba}
            placeholder={T.wabaPlaceholder}
            options={s.wabaOptions}
            value={draft.sender.wabaId}
            onChange={(wabaId) => dispatch(A.senderChanged({ wabaId, phoneNumbers: [] }))}
            searchable
            clearable={false}
            required
            name="campaign-waba"
          />
          <Dropdown
            multiple
            label={T.phoneNumbers}
            placeholder={T.phoneNumbersPlaceholder}
            options={s.phoneOptions}
            value={draft.sender.phoneNumbers}
            onChange={pickPhones}
            disabled={!draft.sender.wabaId}
            disabledReason={T.selectWabaFirst}
            helperText={T.phoneNumbersHint}
            required
            name="campaign-phones"
          />
        </div>
      )}

      {draft.channel === "rcs" && (
        <div className={styles.grid2}>
          <Dropdown
            label={T.senderProfile}
            placeholder={T.senderProfilePlaceholder}
            options={s.profileOptions}
            value={draft.sender.profileName}
            onChange={(profileName) => dispatch(A.senderChanged({ profileName, messageTypeId: null }))}
            searchable
            clearable={false}
            required
            name="campaign-profile"
          />
          <Dropdown
            label={T.messageType}
            placeholder={T.messageTypePlaceholder}
            options={s.messageTypeOptions}
            value={draft.sender.messageTypeId !== null ? String(draft.sender.messageTypeId) : null}
            onChange={(id) => dispatch(A.senderChanged({ messageTypeId: id ? Number(id) : null }))}
            disabled={!draft.sender.profileName}
            disabledReason={T.selectProfileFirst}
            clearable={false}
            required
            name="campaign-message-type"
          />
        </div>
      )}

      {draft.channel && (
        <Dropdown
          label={T.template}
          placeholder={T.templatePlaceholder}
          options={templateOptions}
          value={draft.template.id}
          onChange={chooseTemplate}
          disabled={!s.senderReady}
          disabledReason={T.selectSenderFirst}
          searchable
          required
          emptyMessage={T.noTemplates}
          name="campaign-template"
        />
      )}
      {s.senderReady && !s.templatesLoading && !templateOptions.length && <p className={styles.notice}>{T.noTemplates}</p>}
    </EditorSection>
  );
}
