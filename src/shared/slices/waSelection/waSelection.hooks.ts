import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { WaCategory } from "@/shared/api/wa-template";
import { waSelectionSlice, waSetupChosen, wabaSelected, type WaSelectionState } from "./waSelectionSlice";

type StateWithWaSelection = { [waSelectionSlice.reducerPath]: WaSelectionState };

/**
 * The WABA in use: the saved pick while it still exists, else the first one (null when there is none).
 * Derived on every render, so nothing is written to Redux until the user picks a WABA. While the WABA
 * list is loading (`ids` undefined) the saved pick is used as is.
 */
export const resolveWabaId = (saved: string | null, ids: readonly string[] | undefined): string | null =>
  !ids ? saved : saved && ids.includes(saved) ? saved : (ids[0] ?? null);

/** Saved WABA + setter, shared by the WhatsApp template list and editor (resolve it with `resolveWabaId`). */
export function useSelectedWaba() {
  const wabaId = useSelector((state: StateWithWaSelection) => waSelectionSlice.selectors.selectWabaId(state));
  const dispatch = useDispatch();
  const setWabaId = useCallback((id: string | null) => dispatch(wabaSelected(id)), [dispatch]);
  return [wabaId, setWabaId] as const;
}

/** Category + type chosen on the setup step. */
export function useWaSetupChoice() {
  const state = useSelector((s: StateWithWaSelection) => waSelectionSlice.selectors.selectWaSetup(s));
  const dispatch = useDispatch();
  const setChoice = useCallback((category: WaCategory, templateType: string) => dispatch(waSetupChosen({ category, templateType })), [dispatch]);
  return [{ category: state.category, templateType: state.templateType }, setChoice] as const;
}
