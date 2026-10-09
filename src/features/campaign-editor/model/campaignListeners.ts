import {
  TaskAbortError,
  isAnyOf,
  type TypedStartListening,
} from "@reduxjs/toolkit";
import { CAMPAIGN_EDITOR_TEXT as T, LOG_TEXT } from "@/shared/config/constants";
import { logger } from "@/shared/lib/logger";
import { TOAST_DURATION_MS } from "@/shared/config/toast.config";
import { callEndpoint, fetchApiQuery, isApiError } from "@/shared/api/core";
import { TUC_ENDPOINT } from "@/shared/api/channels/channels.endpoint";
import {
  activeChannelsOf,
  findChannelId,
} from "@/shared/api/channels/channels.lookup";
import { CURRENT_TUC_ID } from "@/shared/config/session";
import {
  campaignDraftActions as A,
  toastShown,
  type RootState,
} from "@/shared/slices";
import {
  needsProcessing,
  processKeyOf,
  processingRequestOf,
} from "@/entities/campaign/lib/processing";
import { CAMPAIGN_CHANNEL_API_NAMES } from "@/entities/campaign/lib/rules";

// Campaign side effects that follow draft changes (instead of useEffect in components):
//   1. start_processing as soon as the files are ready (and again whenever they change);
//   2. the phonebook contact count whenever the chosen groups change.
// Each run cancels the previous one, and a result is only stored if the draft still matches it.

type StartListening = TypedStartListening<RootState>;

// The campaign endpoints load on first use, so they stay in the campaign chunk (not the main bundle).
const campaignApi = () => import("@/shared/api/campaign/campaign.api");

const toast = (type: "success" | "error", message: string) =>
  toastShown({ type, message, durationMs: TOAST_DURATION_MS });

export function startCampaignListeners(startListening: StartListening) {
  /* ---------- 1. file processing ---------- */
  startListening({
    // Due now, and either it just became due or the files changed (or the app restarted with it due).
    predicate: (action, current, previous) => {
      const draft = current.campaignDraft;
      if (!needsProcessing(draft)) return false;
      return (
        action.type === "app/started" ||
        !needsProcessing(previous.campaignDraft) ||
        processKeyOf(draft) !== processKeyOf(previous.campaignDraft)
      );
    },
    effect: async (_action, api) => {
      api.cancelActiveListeners(); // the files changed: an older run is dropped
      const draft = api.getState().campaignDraft;
      const key = processKeyOf(draft);
      const isCurrent = () =>
        processKeyOf(api.getState().campaignDraft) === key;
      try {
        // Channel id from the TUC's active channels, via the shared cache (loaded with the layout; staleTime as in useTuc).
        const tuc = await api.pause(
          fetchApiQuery(
            TUC_ENDPOINT,
            { tucId: CURRENT_TUC_ID },
            { staleTime: Infinity },
          ),
        );
        const channels = activeChannelsOf(tuc);
        const channel = draft.channel;
        const channelId = channel
          ? findChannelId(channels, CAMPAIGN_CHANNEL_API_NAMES[channel])
          : undefined;
        if (channelId === undefined) return;
        const { CAMPAIGN_FILE_PROCESS_ENDPOINT } =
          await api.pause(campaignApi());
        const response = await api.pause(
          callEndpoint(CAMPAIGN_FILE_PROCESS_ENDPOINT, {
            body: processingRequestOf(draft, {
              tucId: CURRENT_TUC_ID,
              channelId,
            }),
            signal: api.signal,
          }),
        );
        if (!isCurrent()) return; // results for files that changed meanwhile are dropped
        api.dispatch(A.filesProcessed(response.file_wise_counts));
        api.dispatch(toast("success", T.processed));
      } catch (error) {
        if (error instanceof TaskAbortError || !isCurrent()) return;
        logger.error(LOG_TEXT.campaign.processingFailed, error);
        api.dispatch(A.filesProcessFailed(key));
        api.dispatch(
          toast(
            "error",
            isApiError(error) && error.message
              ? error.message
              : T.processFailed,
          ),
        );
      }
    },
  });

  /* ---------- 2. phonebook contact count ---------- */
  startListening({
    matcher: isAnyOf(A.phonebookGroupsChosen),
    effect: async (_action, api) => {
      api.cancelActiveListeners(); // another pick: an older count is dropped
      const groupIds = api.getState().campaignDraft.phonebook.groupIds;
      try {
        const { PHONEBOOK_GROUP_COUNT_ENDPOINT } =
          await api.pause(campaignApi());
        // One GET getCount/{id} per group (warcs), through the shared cache.
        const counts = await api.pause(
          Promise.all(
            groupIds.map((id) =>
              fetchApiQuery(PHONEBOOK_GROUP_COUNT_ENDPOINT, {
                groupId: Number(id),
              }),
            ),
          ),
        );
        const now = api.getState().campaignDraft.phonebook.groupIds;
        if (now.join(",") !== groupIds.join(",")) return;
        api.dispatch(
          A.phonebookCounted(
            counts.reduce((sum, c) => sum + (c.count ?? 0), 0),
          ),
        );
      } catch (error) {
        if (error instanceof TaskAbortError) return;
        logger.error(LOG_TEXT.campaign.phonebookCountFailed, error);
        api.dispatch(
          toast(
            "error",
            isApiError(error) && error.message
              ? error.message
              : T.groupsCountFailed,
          ),
        );
      }
    },
  });
}
