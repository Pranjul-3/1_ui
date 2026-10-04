import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { WaCategory } from "@/shared/api/wa-template";
import { waSelectionSlice, waSetupChosen, wabaSelected, type WaSelectionState } from "./waSelectionSlice";

type StateWithWaSelection = { [waSelectionSlice.reducerPath]: WaSelectionState };

/** Selected WABA + setter, shared by the WhatsApp template list and editor. */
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
