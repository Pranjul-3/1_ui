import type { PayloadAction } from "@reduxjs/toolkit";
import type {
  CampaignChannelKey,
  CampaignVariableSlot,
} from "@/shared/api/campaign";
import {
  DEFAULT_SETTINGS,
  emptySender,
  emptyTemplate,
} from "../campaignDraft.defaults";
import { setTemplate } from "../campaignDraft.helpers";
import type {
  CampaignDraftSender,
  CampaignDraftState,
  CampaignDraftVariable,
} from "../campaignDraft.types";

/** Name, channel, sender, template and its variables. */
export const detailsReducers = {
  titleChanged(state: CampaignDraftState, action: PayloadAction<string>) {
    state.title = action.payload;
  },
  /** Name check passed: the title is free and the campaign has its id. */
  titleConfirmed(
    state: CampaignDraftState,
    action: PayloadAction<{ title: string; campaignId: string }>,
  ) {
    state.checkedTitle = action.payload.title;
    state.campaignId = action.payload.campaignId;
  },

  /**
   * Another channel (warcs useChannelSwitchReset): sender, template and variables belong to the old one;
   * uploaded files stay, and are counted again for the new channel (processing takes the channel id).
   */
  /** Another channel: sender, template (and all it drives) and every additional setting start over. */
  channelChosen(
    state: CampaignDraftState,
    action: PayloadAction<CampaignChannelKey>,
  ) {
    if (state.channel === action.payload) return;
    state.channel = action.payload;
    state.sender = emptySender;
    setTemplate(state, emptyTemplate);
    // Settings differ per channel (e.g. message expiry is RCS only): nothing carries over.
    state.settings = DEFAULT_SETTINGS;
    state.counts = null;
  },
  /** Changing the WABA / profile / message type drops the template (its list depends on them). */
  senderChanged(
    state: CampaignDraftState,
    action: PayloadAction<Partial<CampaignDraftSender>>,
  ) {
    const next = { ...state.sender, ...action.payload };
    const keyChanged =
      next.wabaId !== state.sender.wabaId ||
      next.profileName !== state.sender.profileName ||
      next.messageTypeId !== state.sender.messageTypeId;
    state.sender = next;
    if (keyChanged) setTemplate(state, emptyTemplate);
  },

  templateChosen(
    state: CampaignDraftState,
    action: PayloadAction<{
      id: string;
      name: string;
      slots: CampaignVariableSlot[];
    }>,
  ) {
    setTemplate(state, action.payload);
  },
  templateCleared(state: CampaignDraftState) {
    setTemplate(state, emptyTemplate);
  },
  /** A variable holds only the value of its mode: a column, or fixed text / URL (switching mode clears the other). */
  variableChanged(
    state: CampaignDraftState,
    action: PayloadAction<{
      index: number;
      patch: Partial<CampaignDraftVariable>;
    }>,
  ) {
    const v = state.variables[action.payload.index];
    if (!v) return;
    const previousMode = v.mode;
    Object.assign(v, action.payload.patch);
    if (v.mode === "column") {
      v.value = "";
      delete v.fileName;
      if (previousMode !== "column" && !("column" in action.payload.patch))
        v.column = null;
    } else {
      v.column = null;
      if (previousMode !== "static" && !("value" in action.payload.patch)) {
        v.value = "";
        delete v.fileName;
      }
    }
  },
};
