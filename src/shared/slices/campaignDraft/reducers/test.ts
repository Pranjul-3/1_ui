import type { PayloadAction } from "@reduxjs/toolkit";
import type { CampaignDraftState } from "../campaignDraft.types";

/** The test campaign dialog (cleared when it closes). */
export const testReducers = {
  /* ---------- test campaign ---------- */
  testInputChanged(state: CampaignDraftState, action: PayloadAction<string>) {
    state.test.input = action.payload;
  },
  /** The typed number becomes a chip (the caller has checked it). */
  testNumberAdded(state: CampaignDraftState) {
    state.test.numbers.push(state.test.input.trim());
    state.test.input = "";
  },
  testNumberRemoved(state: CampaignDraftState, action: PayloadAction<string>) {
    state.test.numbers = state.test.numbers.filter((n) => n !== action.payload);
  },
  /** Closing the test dialog: nothing of it stays. */
  testCleared(state: CampaignDraftState) {
    state.test = { input: "", numbers: [], values: {} };
  },
  testValueChanged(
    state: CampaignDraftState,
    action: PayloadAction<{ index: number; value: string }>,
  ) {
    state.test.values[action.payload.index] = action.payload.value;
  },
};
