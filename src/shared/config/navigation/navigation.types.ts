import type { LucideIcon } from "lucide-react";
import type { ChannelName } from "@/shared/api/channels/channels.types";
import type { RoutePath } from "./routePaths";

/** What a page needs on the TUC (GET tucs/{tucId}) to be shown. Nothing = always shown. */
export interface ChannelRequirement {
  /** Shown when at least one of these channels is active. */
  channels?: ChannelName[];
  /** Also needs WhatsApp with embedded signup enabled (`is_embedded`). */
  embeddedSignup?: boolean;
}

/** A tab in the navbar under a sidebar item. */
export interface NavTab extends ChannelRequirement {
  id: string;
  label: string;
  path: RoutePath;
  icon?: LucideIcon;
}

/** An item in the sidebar. */
export interface NavItem extends ChannelRequirement {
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
