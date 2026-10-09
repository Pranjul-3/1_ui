export type ChannelKind = "whatsapp" | "rcs";

export interface ChannelBadgeProps {
  /** Nothing known: the `fallback` is shown in a neutral badge. */
  channel: ChannelKind | null | undefined;
  /** Hover text, e.g. "WhatsApp". Leave out for no tooltip. */
  tooltip?: string;
  /** Shown when there is no channel. Default "—". */
  fallback?: string;
  className?: string;
}
