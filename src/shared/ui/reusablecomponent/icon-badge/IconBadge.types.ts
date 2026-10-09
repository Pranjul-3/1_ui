import type { ReactNode } from "react";
import type { ChipTone } from "../chip";

export type IconBadgeSize = "sm" | "md";
export type IconBadgeShape = "square" | "round";

export interface IconBadgeProps {
  /** Any icon (or a short text such as "—"). */
  icon: ReactNode;
  /** Colour family (same tones as Chip). Default "neutral". */
  tone?: ChipTone;
  /** sm 24px · md 32px (default). */
  size?: IconBadgeSize;
  /** Default "square" (rounded corners). */
  shape?: IconBadgeShape;
  /** Hover text; also the accessible name. Leave out for a decorative badge. */
  tooltip?: string;
  className?: string;
}
