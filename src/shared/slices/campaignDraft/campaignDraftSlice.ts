import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { ROUTE_PATHS } from "@/shared/config/navigation";
import { routeChanged } from "../navigation/navigationSlice";
import { createInitialCampaignDraft } from "./campaignDraft.defaults";
import type { CampaignDraftState } from "./campaignDraft.types";
import { deliveryReducers } from "./reducers/delivery";
import { detailsReducers } from "./reducers/details";
import { recipientsReducers } from "./reducers/recipients";
import { testReducers } from "./reducers/test";

export {
  DEFAULT_BATCHING,
  DEFAULT_COUNTRY_CODE,
  DEFAULT_COUNTRY_ISO,
  DEFAULT_REPEAT,
  DEFAULT_SETTINGS,
  createInitialCampaignDraft,
} from "./campaignDraft.defaults";

/**
 * One draft drives create / edit / clone. The reducers are grouped by area (reducers/*); the rules
 * several of them share are in campaignDraft.helpers.
 */
export const campaignDraftSlice = createSlice({
  name: "campaignDraft",
  initialState: createInitialCampaignDraft(),
  reducers: {
    /** New editor session (create), or a saved campaign read back by fromDetail (edit / clone). */
    draftStarted: (_state, action: PayloadAction<CampaignDraftState>) =>
      action.payload,
    draftCleared: () => createInitialCampaignDraft(),
    ...detailsReducers,
    ...recipientsReducers,
    ...deliveryReducers,
    ...testReducers,
  },
  // Kept on the create / edit / clone pages (also across a refresh); cleared when the user leaves them.
  extraReducers: (builder) => {
    builder.addCase(routeChanged, (_state, action) => {
      if (!action.payload.pathname.startsWith(`${ROUTE_PATHS.campaign}/`))
        return createInitialCampaignDraft();
    });
  },
  selectors: {
    selectCampaignDraft: (state) => state,
  },
});

export const campaignDraftActions = campaignDraftSlice.actions;
export const { selectCampaignDraft } = campaignDraftSlice.selectors;
