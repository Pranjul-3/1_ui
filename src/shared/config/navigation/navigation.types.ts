import type { LucideIcon } from "lucide-react";
import type { RoutePath } from "./routePaths";

/** A tab in the navbar under a sidebar item. */
export interface NavTab {
  id: string;
  label: string;
  path: RoutePath;
  icon?: LucideIcon;
}

/** An item in the sidebar. */
export interface NavItem {
  id: string;
  label: string;
  path: RoutePath;
  icon: LucideIcon;
  /** Navbar tabs shown while this item is active. */
  tabs?: NavTab[];
}

/** What the current URL points at in the navigation tree. */
export interface ActiveNavigation {
  pathname: string;
  sidebarItem: NavItem | null;
  navbarTab: NavTab | null;
  /** e.g. "Template / RCS" */
  title: string;
}
