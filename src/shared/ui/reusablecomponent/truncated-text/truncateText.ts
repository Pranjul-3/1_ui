import { TEXT_MAX_CHARS } from "./TruncatedText.config";

/** "A very long campaign na…" — cut to `max` characters with "…"; unchanged when short enough. */
export const truncateText = (text: string, max: number = TEXT_MAX_CHARS): string =>
  text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;

export const isTruncated = (text: string, max: number = TEXT_MAX_CHARS) => text.length > max;
