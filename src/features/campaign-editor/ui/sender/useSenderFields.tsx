import { Braces, Smartphone } from "lucide-react";
import { LABEL_MAX_CHARS } from "../../lib/fileName";
import { CAMPAIGN_EDITOR_TEXT as T } from "@/shared/config/constants";
import { campaignDraftActions as A, useToast } from "@/shared/slices";
import { Chip, Dropdown } from "@/shared/ui/reusablecomponent";
import type { CampaignEditorState } from "../../model/useCampaignEditor";
import styles from "./Sender.module.scss";

/**
 * The three sender fields (sender → numbers / message type → template) and their state, for the step
 * track in SenderSection. Every change goes to Redux.
 */
export function useSenderFields(e: CampaignEditorState) {
  const { draft, dispatch, sender: s } = e;
  const toast = useToast();
  const isWa = draft.channel === "whatsapp";

  // A saved campaign keeps its template even if the list does not return it any more.
  const templateOptions = s.templates.map((t) => ({
    value: String(t.id),
    label: t.template_name,
  }));
  if (
    draft.template.id &&
    !templateOptions.some((o) => o.value === draft.template.id)
  )
    templateOptions.unshift({
      value: draft.template.id,
      label: draft.template.name,
    });
  const chooseTemplate = (id: string | null) => {
    const template = s.templates.find((t) => String(t.id) === id);
    if (!id || !template) return void dispatch(A.templateCleared());
    dispatch(
      A.templateChosen({
        id,
        name: template.template_name,
        slots: template.variable_details ?? [],
      }),
    );
  };

  /** Several numbers only when all are unlimited; otherwise the newest pick replaces the others. */
  const pickPhones = (values: string[]) => {
    if (values.length > 1 && !s.allowsMany(values)) {
      toast.info(T.phoneLimited);
      return dispatch(A.senderChanged({ phoneNumbers: values.slice(-1) }));
    }
    dispatch(A.senderChanged({ phoneNumbers: values }));
  };

  const firstDone = isWa ? !!draft.sender.wabaId : !!draft.sender.profileName;
  const secondDone = isWa
    ? draft.sender.phoneNumbers.length > 0
    : draft.sender.messageTypeId !== null;
  const templateDone = !!draft.template.id;
  const variableCount = draft.template.slots.filter(
    (slot) => !!slot.variable,
  ).length;

  const first = isWa ? (
    <Dropdown
      labelMaxChars={LABEL_MAX_CHARS}
      label={T.waba}
      placeholder={T.wabaPlaceholder}
      options={s.wabaOptions}
      value={draft.sender.wabaId}
      onChange={(wabaId) =>
        dispatch(A.senderChanged({ wabaId, phoneNumbers: [] }))
      }
      searchable
      clearable={false}
      required
      name="campaign-waba"
    />
  ) : (
    <Dropdown
      labelMaxChars={LABEL_MAX_CHARS}
      label={T.senderProfile}
      placeholder={T.senderProfilePlaceholder}
      options={s.profileOptions}
      value={draft.sender.profileName}
      onChange={(profileName) =>
        dispatch(A.senderChanged({ profileName, messageTypeId: null }))
      }
      searchable
      clearable={false}
      required
      name="campaign-profile"
    />
  );

  const second = isWa ? (
    <Dropdown
      labelMaxChars={LABEL_MAX_CHARS}
      label={T.phoneNumbers}
      multiple
      info={T.phoneNumbersHint}
      placeholder={T.phoneNumbersPlaceholder}
      options={s.phoneOptions}
      value={draft.sender.phoneNumbers}
      onChange={pickPhones}
      disabled={!firstDone}
      disabledReason={T.selectWabaFirst}
      required
      name="campaign-phones"
    />
  ) : (
    <Dropdown
      labelMaxChars={LABEL_MAX_CHARS}
      label={T.messageType}
      placeholder={T.messageTypePlaceholder}
      options={s.messageTypeOptions}
      value={
        draft.sender.messageTypeId !== null
          ? String(draft.sender.messageTypeId)
          : null
      }
      onChange={(id) =>
        dispatch(A.senderChanged({ messageTypeId: id ? Number(id) : null }))
      }
      disabled={!firstDone}
      disabledReason={T.selectProfileFirst}
      clearable={false}
      required
      name="campaign-message-type"
    />
  );

  const template = (
    <Dropdown
      labelMaxChars={LABEL_MAX_CHARS}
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
  );

  /** "No approved templates" hint and the chips under the template. */
  const templateNotes = (
    <>
      {s.senderReady && !s.templatesLoading && !templateOptions.length && (
        <p className={styles.note}>{T.noTemplates}</p>
      )}
      {templateDone && (
        <span className={styles.summary}>
          <Chip
            size="sm"
            tone="neutral"
            icon={<Braces size={12} />}
            label={T.variablesChip(variableCount)}
          />
          <Chip
            size="sm"
            tone="info"
            icon={<Smartphone size={12} />}
            label={T.inPreview}
          />
        </span>
      )}
    </>
  );

  return {
    first,
    second,
    template,
    templateNotes,
    firstDone,
    secondDone,
    templateDone,
    senderReady: s.senderReady,
  };
}

export type SenderFields = ReturnType<typeof useSenderFields>;
