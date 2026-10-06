/** Default quick picks, in seconds: 15 min, 30 min, 1 h, 6 h, 1 day. */
export const DEFAULT_DURATION_PRESETS = [900, 1800, 3600, 21600, 86400];
/** Upper bound of each part: at most 29 d 23 h 59 min. */
export const DURATION_MAX = { d: 29, h: 23, m: 59 } as const;
