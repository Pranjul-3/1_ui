/**
 * Serializable record of one visited page, stored in Redux.
 * Ids/labels only (no icons/components) so DevTools can show and replay it.
 */
export interface NavigationSnapshot {
  pathname: string;
  /** e.g. "template" */
  sidebarId: string | null;
  sidebarLabel: string | null;
  /** e.g. "rcs" */
  navbarId: string | null;
  navbarLabel: string | null;
  /** e.g. "Template / RCS" */
  title: string;
  /** ISO timestamp of the visit. */
  visitedAt: string;
}

export interface SidebarUiState {
  /** Desktop: icons-only rail, toggled by click. */
  isCollapsed: boolean;
  /** Mobile: drawer visible. */
  isMobileOpen: boolean;
}

export interface NavigationState {
  current: NavigationSnapshot | null;
  previous: NavigationSnapshot | null;
  sidebar: SidebarUiState;
}
