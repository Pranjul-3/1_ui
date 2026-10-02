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
  sectionsAria: (sectionLabel?: string) => (sectionLabel ? `${sectionLabel} sections` : "Sections"),
} as const;

export const BREADCRUMB_TEXT = {
  navLabel: "Breadcrumb",
  showMore: (count: number) => `Show ${count} more`,
} as const;
