/** `on`: refreshing by itself · `idle`: nothing to refresh · `failed`: the last refresh failed. */
export type LiveState = "on" | "idle" | "failed";

export interface LiveStatusProps {
  state: LiveState;
  /** Short text in the pill, e.g. "Live" / "Up to date" / "Not updating". */
  label: string;
  /** Hover / focus text and the accessible name, e.g. "Live · updated 20 s ago". */
  tooltip: string;
  className?: string;
}
