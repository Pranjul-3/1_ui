import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router";
import { resolveNavigation, type ActiveNavigation } from "@/shared/config/navigation";
import { navigationSlice, routeChanged } from "./navigationSlice";
import type { NavigationState } from "./navigation.types";

/** The part of the root state this slice owns (keeps shared/ free of app-layer imports). */
type StateWithNavigation = { [navigationSlice.reducerPath]: NavigationState };

export const useNavigationSelector = <T>(selector: (state: StateWithNavigation) => T): T =>
  useSelector(selector);

export const useNavigationDispatch = useDispatch;

/**
 * Which sidebar item / navbar tab the URL points at.
 * Read from the URL (not Redux) so it is correct on the very first render.
 */
export function useActiveNavigation(): ActiveNavigation {
  const { pathname } = useLocation();
  return useMemo(() => resolveNavigation(pathname), [pathname]);
}

/** Mirrors every URL change into Redux. Mount once, in the root layout. */
export function useNavigationTracker(): void {
  const dispatch = useDispatch();
  const active = useActiveNavigation();

  useEffect(() => {
    dispatch(routeChanged(active));
  }, [dispatch, active]);
}
