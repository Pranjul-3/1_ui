/** The reason line in the details panel is cut after this many characters (full text in a tooltip). */
export const REASON_MAX_CHARS = 25;

/** While a campaign is running or scheduled, the list re-fetches this often (ms); otherwise it doesn't. */
export const LIVE_REFRESH_MS = 30_000;

/** How often "updated … ago" is re-worded (ms). */
export const LIVE_CLOCK_MS = 10_000;

/** Up to this many seconds since the last refresh reads as "just now". */
export const JUST_NOW_SECONDS = 15;

/** Client-side pages: 10 campaigns per page. */
export const PAGE_SIZE = 10;

/** Status filter: tabs shown ("All" + 3 statuses); the rest are under "More ▾" (keeps search on the same line). */
export const FILTER_TABS_VISIBLE = 4;
