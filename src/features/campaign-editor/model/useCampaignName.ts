import { useState } from "react";
import {
  CAMPAIGN_EDITOR_TEXT as T,
  CAMPAIGN_VALIDATION_TEXT as V,
} from "@/shared/config/constants";
import { useCheckCampaignName } from "@/shared/api/campaign";
import { CURRENT_TUC_ID } from "@/shared/config/session";
import {
  campaignDraftActions as A,
  useCampaignDraft,
  useCampaignDraftDispatch,
  useToast,
} from "@/shared/slices";
import { CAMPAIGN_NAME_MIN, isTitleConfirmed } from "@/entities/campaign";

export type NameStatus = "idle" | "checking" | "taken" | "error";

/** The campaign name and its "Check" button (warcs): a free title gives the campaign its id. */
export function useCampaignName(nameLocked: boolean) {
  const draft = useCampaignDraft();
  const dispatch = useCampaignDraftDispatch();
  const toast = useToast();
  const checkName = useCheckCampaignName();
  const [status, setStatus] = useState<Exclude<NameStatus, "taken">>("idle");
  // The title the server said is taken; typing anything else clears it (derived, no effect).
  const [takenTitle, setTakenTitle] = useState<string | null>(null);

  const title = draft.title.trim();
  const titleConfirmed = isTitleConfirmed(draft);
  const nameStatus: NameStatus = takenTitle === title ? "taken" : status;

  const checkTitle = async () => {
    if (nameLocked || title.length < CAMPAIGN_NAME_MIN || titleConfirmed)
      return;
    setStatus("checking");
    try {
      const response = await checkName.mutateAsync({
        id: draft.campaignId ?? "",
        title,
        tuc_id: CURRENT_TUC_ID,
      });
      setStatus("idle");
      if (response.already_exists) return setTakenTitle(title);
      dispatch(A.titleConfirmed({ title, campaignId: response.campaign_id }));
      toast.success(T.nameFree);
    } catch {
      setStatus("error");
      toast.error(T.nameCheckFailed);
    }
  };

  return {
    nameStatus,
    // Only "taken" is shown under the field; length rules are explained by the Check button's tooltip.
    nameError: nameStatus === "taken" ? V.nameTaken : undefined,
    titleConfirmed,
    checkTitle,
    canCheckTitle:
      !nameLocked && !titleConfirmed && title.length >= CAMPAIGN_NAME_MIN,
  };
}
