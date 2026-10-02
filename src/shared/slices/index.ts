import { combineSlices } from "@reduxjs/toolkit";
import { navigationSlice } from "./navigation";

/**
 * Every Redux slice in the project lives in this folder.
 * To add one: create `slices/<name>/`, then list it here.
 */
export const rootReducer = combineSlices(navigationSlice);

export type RootState = ReturnType<typeof rootReducer>;

export * from "./navigation";
