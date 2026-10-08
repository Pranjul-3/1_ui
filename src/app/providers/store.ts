import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import { PERSIST_CONFIG } from "@/shared/config/persist.config";
import { loadPersisted, savePersisted } from "@/shared/lib";
import { appStarted, rootReducer, type RootState } from "@/shared/slices";
import { listenerMiddleware } from "./listeners";

type PersistedKey = (typeof PERSIST_CONFIG.slices)[number];

/** Saved selections (RCS sender, WhatsApp WABA / setup) so a refresh keeps them. */
function preloadedState(): Partial<RootState> | undefined {
  const saved = loadPersisted(PERSIST_CONFIG.key, PERSIST_CONFIG.version);
  if (!saved) return undefined;
  const initial = rootReducer(undefined, { type: "@@persist/init" });
  const state: Partial<RootState> = {};
  for (const key of PERSIST_CONFIG.slices) {
    // Merge over the defaults so a newly added field still gets its initial value.
    if (saved[key])
      Object.assign(state, {
        [key]: { ...initial[key], ...(saved[key] as object) },
      });
  }
  return state;
}

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: preloadedState(),
  devTools: import.meta.env.DEV,
  middleware: (getDefault) =>
    getDefault().prepend(listenerMiddleware.middleware),
});

// Lets listeners pick up work restored from the browser (e.g. files still waiting to be processed).
store.dispatch(appStarted());

// Save only when one of the persisted slices actually changed.
let previous = PERSIST_CONFIG.slices.map((key) => store.getState()[key]);
store.subscribe(() => {
  const state = store.getState();
  const current = PERSIST_CONFIG.slices.map((key: PersistedKey) => state[key]);
  if (current.every((slice, i) => slice === previous[i])) return;
  previous = current;
  savePersisted(
    PERSIST_CONFIG.key,
    PERSIST_CONFIG.version,
    Object.fromEntries(PERSIST_CONFIG.slices.map((key) => [key, state[key]])),
  );
});

export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
