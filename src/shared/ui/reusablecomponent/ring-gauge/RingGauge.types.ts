import type { ReactNode } from "react";
import type { ChipTone } from "../chip";

export interface RingSegment {
  id: string;
  label: string;
  value: number;
  tone: ChipTone;
}

export interface RingGaugeProps {
  segments: RingSegment[];
  /** Big text in the middle, e.g. "71%". */
  center: ReactNode;
  /** A small pill under the value, e.g. "39.4%" (tinted in the focused segment's colour). */
  badge?: ReactNode;
  /** Small text at the bottom, e.g. "of clicks". */
  caption?: ReactNode;
  ariaLabel: string;
  /** Outer size in px. Default 96. */
  size?: number;
  /** Ring thickness in px. Default 10. */
  thickness?: number;
  /** Slowly pulsing (e.g. still running). */
  active?: boolean;
  /** The focused segment(s): they stay bright and lift, the others dim. */
  selected?: string | readonly string[] | null;
  /** Clicking a segment focuses it; clicking it again clears (null). Without it, segments are not clickable. */
  onSelect?: (id: string | null) => void;
  className?: string;
}
