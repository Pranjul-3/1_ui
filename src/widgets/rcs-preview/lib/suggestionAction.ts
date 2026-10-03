import type { RcsSuggestion } from "@/shared/api/rcs-template";
import { CALENDAR_EVENT_URL, MAPS_LAT_LNG_URL, MAPS_SEARCH_URL } from "../config/actionUrls";

export interface SuggestionTarget {
  href: string;
  /** Open in a new tab (web links) vs. hand to the OS (tel:). */
  newTab: boolean;
}

const isWebUrl = (url?: string) => !!url && /^https?:\/\//i.test(url.trim());

/** "2026-10-05 10:00:00" → "20261005T100000" (local time, no timezone). */
const toCalendarStamp = (value?: string) => value?.replace(/[-:]/g, "").replace(" ", "T") ?? "";

/** What tapping a suggestion opens, or null when it only sends a reply. */
export function suggestionTarget(s: RcsSuggestion): SuggestionTarget | null {
  switch (s.suggestionType) {
    case "url_action":
      return isWebUrl(s.url) ? { href: s.url!.trim(), newTab: true } : null;
    case "url_button_with_tracking": {
      const url = s.fullUrl || s.url;
      return isWebUrl(url) ? { href: url!.trim(), newTab: true } : null;
    }
    case "dialer_action":
      return s.phoneNumber?.trim() ? { href: `tel:${s.phoneNumber.trim()}`, newTab: false } : null;
    case "view_location_latlong":
      return s.latitude && s.longitude ? { href: MAPS_LAT_LNG_URL(s.latitude, s.longitude), newTab: true } : null;
    case "view_location_query":
      return s.query?.trim() ? { href: MAPS_SEARCH_URL(s.query.trim()), newTab: true } : null;
    case "calendar_event":
      return s.startTime && s.endTime
        ? { href: CALENDAR_EVENT_URL(s.title ?? "", s.description ?? "", toCalendarStamp(s.startTime), toCalendarStamp(s.endTime)), newTab: true }
        : null;
    default:
      return null;
  }
}
