import type { CampaignStatusKey } from "@/entities/campaign";

/** Re-fetch the report this often while the campaign is running. */
export const REPORT_REFRESH_MS = 30000;

/** Links longer than this are cut in the middle (full link in a tooltip). */
export const LINK_MAX_CHARS = 36;

/** From this many batches, the timeline gets an overview strip to jump around. */
export const OVERVIEW_FROM = 6;
/** On phones (vertical timeline), only this many batches until "Show all". */
export const PHONE_BATCHES = 5;
/** ‹ › scroll by this share of the visible width. */
export const SCROLL_STEP = 0.8;

/** The big delivery ring, px. */
export const DELIVERY_RING_SIZE = 176;

/** Statuses that change by themselves: the campaign is re-read every REPORT_REFRESH_MS while in one. */
export const STATUS_CAN_CHANGE: readonly CampaignStatusKey[] = [
  "running",
  "paused",
];
