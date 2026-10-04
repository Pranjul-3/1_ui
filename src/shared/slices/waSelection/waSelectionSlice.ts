import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { WaCategory } from "@/shared/api/wa-template";

export interface WaSelectionState {
  /** WABA whose templates are listed / created (sent as bot_id). */
  wabaId: string | null;
  /** Setup step choice (kept so a page refresh doesn't lose it). */
  category: WaCategory;
  /** Template type label, e.g. "Custom", "Limited-Time Offer". */
  templateType: string;
}

const initialState: WaSelectionState = { wabaId: null, category: "MARKETING", templateType: "Custom" };

export const waSelectionSlice = createSlice({
  name: "waSelection",
  initialState,
  reducers: {
    wabaSelected(state, action: PayloadAction<string | null>) {
      state.wabaId = action.payload;
    },
    waSetupChosen(state, action: PayloadAction<{ category: WaCategory; templateType: string }>) {
      state.category = action.payload.category;
      state.templateType = action.payload.templateType;
    },
  },
  selectors: {
    selectWabaId: (state) => state.wabaId,
    selectWaSetup: (state) => state,
  },
});

export const { wabaSelected, waSetupChosen } = waSelectionSlice.actions;
export const { selectWabaId, selectWaSetup } = waSelectionSlice.selectors;
