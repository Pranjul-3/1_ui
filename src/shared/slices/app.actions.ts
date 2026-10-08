import { createAction } from "@reduxjs/toolkit";

/**
 * Dispatched once, right after the store is created (with any state restored from the browser), so
 * listeners can pick up work left from before a refresh (e.g. files that still need processing).
 */
export const appStarted = createAction("app/started");
