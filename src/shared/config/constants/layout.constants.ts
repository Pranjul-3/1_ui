export const SIDEBAR_TEXT = {
  navLabel: "Main navigation",
  expand: "Expand",
  collapse: "Collapse",
  expandAria: "Expand sidebar",
  collapseAria: "Collapse sidebar",
} as const;

export const APP_BAR_TEXT = {
  toggleNavigation: "Toggle navigation",
  credits: "Available credits",
  creditsAria: (credits: number) => `${credits} credits`,
  notifications: "Notifications",
} as const;

export const USER_MENU_TEXT = {
  settings: "Settings",
  logout: "Logout",
  accountId: (role: string, id: number) => `${role} ID: ${id}`,
} as const;

export const NAVBAR_TEXT = {
  sectionsAria: (sectionLabel?: string) =>
    sectionLabel ? `${sectionLabel} sections` : "Sections",
} as const;

export const BREADCRUMB_TEXT = {
  navLabel: "Breadcrumb",
  showMore: (count: number) => `Show ${count} more`,
} as const;

/** The pages shown follow the channels active on the TUC (GET tucs/{tucId}). */
export const CHANNEL_ACCESS_TEXT = {
  loading: "Loading your channels…",
  loadFailedTitle: "Could not load your channels",
  loadFailed:
    "The pages you can use depend on your account's channels. Please try again.",
  retry: "Try again",
  noneTitle: "No channels yet",
  none: "No channel is active on your account. Contact your administrator to enable WhatsApp or RCS.",
} as const;
