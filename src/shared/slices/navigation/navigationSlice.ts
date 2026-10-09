import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ActiveNavigation } from "@/shared/config/navigation";
import type { NavigationSnapshot, NavigationState } from "./navigation.types";

const initialState: NavigationState = {
  current: null,
  previous: null,
  sidebar: { isCollapsed: false, isMobileOpen: false },
};

export const navigationSlice = createSlice({
  name: "navigation",
  initialState,
  reducers: {
    /** Dispatched once per URL change by the router subscription (app/router). Do not dispatch from click handlers. */
    routeChanged: {
      reducer(state, action: PayloadAction<NavigationSnapshot>) {
        if (state.current?.pathname === action.payload.pathname) return;
        state.previous = state.current;
        state.current = action.payload;
        state.sidebar.isMobileOpen = false;
      },
      // Timestamp is created here so the reducer stays pure.
      prepare: (active: ActiveNavigation) => ({
        payload: {
          pathname: active.pathname,
          sidebarId: active.sidebarItem?.id ?? null,
          sidebarLabel: active.sidebarItem?.label ?? null,
          navbarId: active.navbarTab?.id ?? null,
          navbarLabel: active.navbarTab?.label ?? null,
          title: active.title,
          visitedAt: new Date().toISOString(),
        } satisfies NavigationSnapshot,
      }),
    },
    sidebarCollapseToggled(state) {
      state.sidebar.isCollapsed = !state.sidebar.isCollapsed;
    },
    mobileSidebarToggled(state) {
      state.sidebar.isMobileOpen = !state.sidebar.isMobileOpen;
    },
    mobileSidebarClosed(state) {
      state.sidebar.isMobileOpen = false;
    },
  },
  selectors: {
    selectCurrentPage: (state) => state.current,
    selectPreviousPage: (state) => state.previous,
    selectSidebarUi: (state) => state.sidebar,
  },
});

export const { routeChanged, sidebarCollapseToggled, mobileSidebarToggled, mobileSidebarClosed } =
  navigationSlice.actions;

export const { selectCurrentPage, selectPreviousPage, selectSidebarUi } =
  navigationSlice.selectors;
