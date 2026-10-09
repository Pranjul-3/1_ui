import type { CampaignProcessingRequest } from "@/shared/api/campaign";
import type { CampaignDraftState } from "@/shared/slices";

// File processing (warcs start_processing): when it is due, what it sends, and which run a result is for.
// Plain functions of the draft, used by the processing listener and by the UI ("Processing…").

/**
 * Identifies one set of files to process: anything that changes the result changes the key (files,
 * their state and recipient column, the duplicates option). A result for another key is stale.
 */
export const processKeyOf = (draft: CampaignDraftState): string =>
  [
    draft.campaignId ?? "",
    draft.options.removeDuplicates,
    ...draft.files.map(
      (f) => `${f.name}:${f.status}:${f.recipientColumn}:${f.columnConfirmed}`,
    ),
  ].join("|");

/** Every file uploaded and its recipient column confirmed. */
const filesReady = (draft: CampaignDraftState) =>
  draft.files.length > 0 &&
  draft.files.every(
    (f) =>
      f.status === "ready" && f.columnConfirmed && f.recipientColumn !== null,
  );

/**
 * Processing is due: Upload / Copy Paste, a saved campaign, all files ready, no counts yet, and not
 * already failed for exactly these files (a failure is not retried until something changes).
 */
export const needsProcessing = (draft: CampaignDraftState): boolean =>
  draft.method !== "phonebook" &&
  !!draft.campaignId &&
  draft.counts === null &&
  filesReady(draft) &&
  draft.processFailedKey !== processKeyOf(draft);

/** The start_processing body for the current files. */
export const processingRequestOf = (
  draft: CampaignDraftState,
  ctx: { tucId: number; channelId: number },
): CampaignProcessingRequest => ({
  tuc_id: ctx.tucId,
  campaign_uuid: draft.campaignId ?? "",
  recipient_mapping: draft.files.map((f) => ({
    file_name: f.name,
    recipient_header_name: f.columns[f.recipientColumn ?? 0] ?? "",
    recipient_header_number: f.recipientColumn ?? 0,
  })),
  options: {
    exclude_duplicates: draft.options.removeDuplicates,
    exclude_invalid_numbers: true,
  },
  channel_id: ctx.channelId,
});
