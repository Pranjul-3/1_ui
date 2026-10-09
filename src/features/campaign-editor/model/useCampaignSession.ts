import { useEffect, useRef, useState } from "react";
import type { CampaignChannelKey } from "@/shared/api/campaign";
import { useCampaignDetail } from "@/shared/api/campaign";
import {
  campaignDraftActions as A,
  createInitialCampaignDraft,
  useCampaignDraft,
  useCampaignDraftDispatch,
} from "@/shared/slices";
import { defaultCampaignTitle, draftFromDetail } from "@/entities/campaign";
import type { CampaignEditorTarget } from "./useCampaignEditor";

/**
 * Starts the editor session: a restored draft as it was; else empty for create, the saved campaign for
 * edit / clone. (The draft is cleared when the user leaves these pages, not on unmount, so a refresh keeps it.)
 */
export function useCampaignSession(
  target: CampaignEditorTarget,
  /** Preselected for a new campaign: the first channel the TUC has. */
  defaultChannel: CampaignChannelKey | null,
) {
  const draft = useCampaignDraft();
  const dispatch = useCampaignDraftDispatch();
  // A draft for this same page survives a refresh (persisted slice): keep it instead of starting over.
  const [restored] = useState(
    () =>
      draft.mode === target.mode &&
      (target.mode === "create"
        ? draft.title !== ""
        : draft.campaignId === target.campaignId),
  );
  // Read once: a new campaign is started with the channel known when the page opened.
  const [firstChannel] = useState(defaultChannel);
  // A restored draft does not reload the campaign (it would overwrite unsaved changes).
  const detail = useCampaignDetail(
    target.mode === "create" || restored ? null : target.campaignId,
  );

  useEffect(() => {
    if (restored) return void dispatch(A.interruptedUploadsFailed());
    // New campaign: prefilled title and the first channel, like warcs.
    if (target.mode === "create")
      dispatch(
        A.draftStarted({
          ...createInitialCampaignDraft("create"),
          title: defaultCampaignTitle(),
          channel: firstChannel,
        }),
      );
  }, [restored, target.mode, firstChannel, dispatch]);

  // Edit / clone: load the campaign once, from a fresh fetch (never a cached copy from before the last
  // save), and never again after that, so a background refetch can't wipe what the user changed.
  // Once per visit: leaving clears the draft while this page is still mounted, and that must not
  // load the (pre-save) campaign back in.
  const loaded = draft.campaignId === target.campaignId;
  const started = useRef(false);
  useEffect(() => {
    if (
      !started.current &&
      !restored &&
      target.mode !== "create" &&
      !loaded &&
      detail.data &&
      !detail.isFetching
    ) {
      started.current = true;
      dispatch(A.draftStarted(draftFromDetail(detail.data, target.mode)));
    }
  }, [restored, target.mode, loaded, detail.data, detail.isFetching, dispatch]);

  return {
    isLoading:
      !restored && target.mode !== "create" && (detail.isPending || !loaded),
    loadFailed: !restored && detail.isError,
  };
}
