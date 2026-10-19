import type { ChipTone } from "../chip";

export interface FunnelBar {
  id: string;
  label: string;
  value: number;
  /** The number at the end of the bar (formatted), e.g. "11,210". */
  valueText: string;
  /** A tinted pill after it, e.g. "94.7%". */
  badge?: string;
  tone?: ChipTone;
}

export interface FunnelBarsProps {
  bars: FunnelBar[];
  ariaLabel: string;
  /** The value of a full-width bar. Default: the largest value. */
  max?: number;
  /** Focused bar(s): the rest fade. */
  selected?: readonly string[];
  /** Makes bars clickable (click again = null). */
  onSelect?: (id: string | null) => void;
  className?: string;
}
