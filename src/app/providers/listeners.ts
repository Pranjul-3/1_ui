import { createListenerMiddleware } from "@reduxjs/toolkit";
import type { RootState } from "@/shared/slices";
// The listener file only (not the feature index), so the lazy-loaded editor stays out of the first load.
import { startCampaignListeners } from "@/features/campaign-editor/model/campaignListeners";

/**
 * Side effects that follow state changes live here, not in components (no useEffect writing state):
 * a listener reacts to actions, runs once per change, and cancels a stale run when the state moves on.
 */
export const listenerMiddleware = createListenerMiddleware();

export const startAppListening =
  listenerMiddleware.startListening.withTypes<RootState>();
export type AppStartListening = typeof startAppListening;

startCampaignListeners(startAppListening);
