import { CAMPAIGN_EDITOR_TEXT } from "@/shared/config/constants";
import type { CampaignChannelKey } from "@/shared/api/campaign";
import type { ChannelName } from "@/shared/api/channels/channels.types";
import type {
  CampaignDraftFile,
  CampaignDraftState,
  CampaignEditorMode,
} from "@/shared/slices";

/** Channel order (warcs lists RCS first); the first one the TUC has is preselected for a new campaign. */
export const CAMPAIGN_CHANNELS: CampaignChannelKey[] = ["rcs", "whatsapp"];

/** Each campaign channel's name in GET tucs/{tucId} (where its id and active status come from). */
export const CAMPAIGN_CHANNEL_API_NAMES: Record<
  CampaignChannelKey,
  ChannelName
> = {
  rcs: "RCS",
  whatsapp: "WHATSAPP",
};

const pad = (n: number, size = 2) => String(n).padStart(size, "0");

/** warcs generateUniqueCampaignTitle: "Campaign_2026-10-06T02:03:22.000Z" from the browser's local time. */
export function defaultCampaignTitle(now: Date = new Date()): string {
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.${pad(now.getMilliseconds(), 3)}`;
  return `${CAMPAIGN_EDITOR_TEXT.titlePrefix}_${date}T${time}Z`;
}

export const CAMPAIGN_NAME_MIN = 3;

/** Launch starts one minute from now when "send immediately" (warcs). */
export const START_NOW_DELAY_MS = 60_000;

export const primaryFile = (
  draft: Pick<CampaignDraftState, "files">,
): CampaignDraftFile | undefined => draft.files.find((f) => f.isPrimary);

/** Sum of valid numbers over the processed files. */
export const validCountOf = (draft: Pick<CampaignDraftState, "counts">) =>
  (draft.counts ?? []).reduce((sum, c) => sum + c.validCount, 0);

export const isTitleConfirmed = (
  draft: Pick<CampaignDraftState, "title" | "checkedTitle" | "campaignId">,
) => !!draft.campaignId && draft.checkedTitle === draft.title.trim();

/** Recipients the campaign sends to: processed valid numbers, or the phonebook total. */
/**
 * Who can change the channel: a new campaign, any clone, and an edit of a campaign still "created"
 * (nothing built on the channel yet). Edit of anything else, reschedule and preview keep it.
 */
export const canChangeChannel = (
  mode: CampaignEditorMode,
  sourceStatus: string,
) =>
  mode === "create" ||
  mode === "clone" ||
  (mode === "edit" && sourceStatus.trim().toLowerCase() === "created");

/** Starts at a set time: "Schedule for later", or Set batches (they always schedule the start). */
export const isScheduledStart = (
  draft: Pick<CampaignDraftState, "schedule" | "batching">,
) => draft.batching.method === "manual" || !draft.schedule.startNow;

/** Repeat needs a scheduled start (not "Send immediately"). */
export const canRepeat = isScheduledStart;

export const recipientCountOf = (
  draft: Pick<CampaignDraftState, "method" | "phonebook" | "counts">,
) =>
  draft.method === "phonebook" ? draft.phonebook.count : validCountOf(draft);
