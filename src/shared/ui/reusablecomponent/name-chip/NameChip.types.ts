import type { ChipTone } from "../chip";

/** The circle half over the chip's right end. */
export interface NameChipBadge {
  /** A letter or two, e.g. the first letter of a status. */
  text: string;
  tone: ChipTone;
  /** Full meaning, on hover (and the accessible name). */
  tooltip: string;
  /** Slow pulse, e.g. something still running. */
  pulse?: boolean;
}

export interface NameChipProps {
  label: string;
  badge?: NameChipBadge;
  className?: string;
}
