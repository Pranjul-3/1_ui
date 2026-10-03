// Where suggestion taps go in the preview (same targets as warcs SuggestionsPreview).
export const MAPS_LAT_LNG_URL = (lat: string, lng: string) => `https://www.google.com/maps?q=${lat},${lng}`;
export const MAPS_SEARCH_URL = (query: string) => `https://www.google.com/maps/search/${encodeURIComponent(query)}`;
export const CALENDAR_EVENT_URL = (title: string, details: string, start: string, end: string) =>
  `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&details=${encodeURIComponent(details)}&dates=${start}/${end}`;
