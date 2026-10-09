import {
  useCampaignDraft,
  useCampaignDraftDispatch,
  type CampaignEditorMode,
} from "@/shared/slices";
import { useChannelAccess } from "@/features/channel-access";
import {
  CAMPAIGN_CHANNELS,
  CAMPAIGN_CHANNEL_API_NAMES,
  canChangeChannel,
  isTitleConfirmed,
} from "@/entities/campaign";
import { useCampaignFiles } from "./useCampaignFiles";
import { useCampaignName } from "./useCampaignName";
import { useCampaignSender } from "./useCampaignSender";
import { useCampaignSession } from "./useCampaignSession";
import { useCampaignSubmit } from "./useCampaignSubmit";
import { useEditorSections } from "./useEditorSections";
import { useUnsavedCampaign } from "./useUnsavedCampaign";
import { useLeaveGuard } from "@/shared/lib";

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
  // Only the channels active on the TUC are offered (plus the one a saved campaign already uses).
  const access = useChannelAccess();
  const activeChannels = CAMPAIGN_CHANNELS.filter((c) =>
    access.has(CAMPAIGN_CHANNEL_API_NAMES[c]),
  );
  const channelOptions = CAMPAIGN_CHANNELS.filter(
    (c) => activeChannels.includes(c) || c === draft.channel,
  );
  const session = useCampaignSession(target, activeChannels[0] ?? null);
  const sender = useCampaignSender();
  const files = useCampaignFiles(sender.channelId);
  // Preview: the whole campaign, read-only, every section open.
  const readOnly = target.mode === "preview";
  const sections = useEditorSections(readOnly);
  const nameLocked = target.mode !== "create";
  const name = useCampaignName(nameLocked);
  // Leaving with unsaved changes (Back, sidebar, breadcrumb, browser back) asks first. A refresh is
  // fine: the draft survives it, so there is no browser prompt.
  const unsaved = useUnsavedCampaign(
    !session.isLoading && (target.mode !== "create" || draft.title !== ""),
  );
  const leaveGuard = useLeaveGuard(unsaved && !readOnly, {
    warnOnUnload: false,
  });
  const submit = useCampaignSubmit({
    mode: target.mode,
    channelId: sender.channelId,
    setSectionOpen: sections.setSectionOpen,
    // Saved / launched: the way back to the list is not asked about.
    onDone: () => {
      leaveGuard.allowLeave();
      onDone();
    },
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
    channelOptions,
    /** A navigation is waiting: "Discard changes?" (stay / leave). */
    leaveBlocked: leaveGuard.blocked,
    stayOnPage: leaveGuard.stay,
    leavePage: leaveGuard.leave,
    /** Until the title is checked every section stays closed and locked (warcs). */
    sectionsLocked: !name.titleConfirmed,
    canSaveDraft: isTitleConfirmed(draft) && hasSender,
    /** Test needs a saved name, a ready sender and a template (from Redux). */
    canTest: isTitleConfirmed(draft) && hasSender && !!draft.template.id,
  };
}

export type CampaignEditorState = ReturnType<typeof useCampaignEditor>;
