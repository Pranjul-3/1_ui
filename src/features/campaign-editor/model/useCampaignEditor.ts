import {
  useCampaignDraft,
  useCampaignDraftDispatch,
  type CampaignEditorMode,
} from "@/shared/slices";
import { canChangeChannel, isTitleConfirmed } from "@/entities/campaign";
import { useCampaignFiles } from "./useCampaignFiles";
import { useCampaignName } from "./useCampaignName";
import { useCampaignSender } from "./useCampaignSender";
import { useCampaignSession } from "./useCampaignSession";
import { useCampaignSubmit } from "./useCampaignSubmit";
import { useEditorSections } from "./useEditorSections";

export type { NameStatus } from "./useCampaignName";

export interface CampaignEditorTarget {
  mode: CampaignEditorMode;
  /** The campaign to edit, or the new campaign a clone created. */
  campaignId: string | null;
}

/**
 * One editor for create, edit and clone. The draft lives in Redux: create starts empty,
 * edit / clone read GET campaigns/{id} into it. Every request is built from it.
 * This hook only puts the parts together: session, name, sections, sender, files, submit.
 */
export function useCampaignEditor(
  target: CampaignEditorTarget,
  onDone: () => void,
) {
  const draft = useCampaignDraft();
  const dispatch = useCampaignDraftDispatch();
  const session = useCampaignSession(target);
  const sender = useCampaignSender();
  const files = useCampaignFiles(sender.channelId);
  // Preview: the whole campaign, read-only, every section open.
  const readOnly = target.mode === "preview";
  const sections = useEditorSections(readOnly);
  const nameLocked = target.mode !== "create";
  const name = useCampaignName(nameLocked);
  const submit = useCampaignSubmit({
    mode: target.mode,
    channelId: sender.channelId,
    setSectionOpen: sections.setSectionOpen,
    onDone,
  });
  const hasSender = sender.channelId !== undefined;

  return {
    target,
    draft,
    dispatch,
    sender,
    files,
    ...session,
    ...name,
    ...sections,
    ...submit,
    nameLocked,
    // A clone, or a still-"created" campaign, may switch channel; only the name is fixed then (from Redux).
    channelLocked: !canChangeChannel(target.mode, draft.sourceStatus),
    readOnly,
    /** Until the title is checked every section stays closed and locked (warcs). */
    sectionsLocked: !name.titleConfirmed,
    canSaveDraft: isTitleConfirmed(draft) && hasSender,
    /** Test needs a saved name, a ready sender and a template (from Redux). */
    canTest: isTitleConfirmed(draft) && hasSender && !!draft.template.id,
  };
}

export type CampaignEditorState = ReturnType<typeof useCampaignEditor>;
