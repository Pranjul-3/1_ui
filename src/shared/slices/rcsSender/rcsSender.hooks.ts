import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { rcsSenderSelected, rcsSenderSlice } from "./rcsSenderSlice";
import type { RcsSenderSelection, RcsSenderState } from "./rcsSender.types";

/** The part of the root state this slice owns (keeps shared/ free of app-layer imports). */
type StateWithRcsSender = { [rcsSenderSlice.reducerPath]: RcsSenderState };

/** Shared sender selection + a setter that stores it. */
export function useSharedRcsSender() {
  const selection = useSelector((state: StateWithRcsSender) => rcsSenderSlice.selectors.selectRcsSender(state));
  const dispatch = useDispatch();
  const setSelection = useCallback((next: RcsSenderSelection) => dispatch(rcsSenderSelected(next)), [dispatch]);
  return [selection, setSelection] as const;
}
