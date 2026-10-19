import type { ReactNode } from "react";
import type { ChipTone } from "../chip";

export interface StatTileProps {
  label: string;
  /** The big number (already formatted). */
  value: ReactNode;
  /** One line under the number, e.g. "94.7% of submitted". */
  hint?: ReactNode;
  /** Colour of the top edge and the icon (same tones as Chip). Default "neutral". */
  tone?: ChipTone;
  icon?: ReactNode;
  /** Shimmer instead of the value while it loads. */
  loading?: boolean;
  /** Makes the tile a button (e.g. to focus it in a chart). */
  onClick?: () => void;
  /** Focused: lifted and outlined in its tone. */
  selected?: boolean;
  /** Something else is focused: faded. */
  dimmed?: boolean;
  className?: string;
}
