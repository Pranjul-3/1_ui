import { useDispatch, useSelector } from "react-redux";
import { campaignDraftSlice } from "./campaignDraftSlice";
import type { CampaignDraftState } from "./campaignDraft.types";

type StateWithCampaignDraft = {
  [campaignDraftSlice.reducerPath]: CampaignDraftState;
};

/** The whole campaign being edited. */
export const useCampaignDraft = () =>
  useSelector((state: StateWithCampaignDraft) =>
    campaignDraftSlice.selectors.selectCampaignDraft(state),
  );

export const useCampaignDraftDispatch = useDispatch;
