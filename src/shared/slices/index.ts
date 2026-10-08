import { combineSlices } from "@reduxjs/toolkit";
import { campaignDraftSlice } from "./campaignDraft";
import { navigationSlice } from "./navigation";
import { rcsSenderSlice } from "./rcsSender";
import { toastSlice } from "./toast";
import { waSelectionSlice } from "./waSelection";

/**
 * Every Redux slice in the project lives in this folder.
 * To add one: create `slices/<name>/`, then list it here.
 */
export const rootReducer = combineSlices(campaignDraftSlice, navigationSlice, rcsSenderSlice, toastSlice, waSelectionSlice);

export type RootState = ReturnType<typeof rootReducer>;

export * from "./app.actions";
export * from "./campaignDraft";
export * from "./navigation";
export * from "./rcsSender";
export * from "./toast";
export * from "./waSelection";
