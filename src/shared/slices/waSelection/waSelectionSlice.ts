import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { ROUTE_PATHS } from "@/shared/config/navigation";
import type { WaCategory } from "@/shared/api/wa-template";
import { routeChanged } from "../navigation/navigationSlice";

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
  // Kept inside the WhatsApp tab (list → create → edit, refresh); cleared when the user leaves it.
  extraReducers: (builder) => {
    builder.addCase(routeChanged, (_state, action) => {
      if (!action.payload.pathname.startsWith(ROUTE_PATHS.templateWhatsapp)) return initialState;
    });
  },
  selectors: {
    selectWabaId: (state) => state.wabaId,
    selectWaSetup: (state) => state,
  },
});

export const { wabaSelected, waSetupChosen } = waSelectionSlice.actions;
export const { selectWabaId, selectWaSetup } = waSelectionSlice.selectors;
