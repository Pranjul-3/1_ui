import type { ReactNode } from "react";
import type { ChipTone } from "./Chip.config";

export type ChipSize = "sm" | "md" | "lg";
export type ChipShape = "rounded" | "rectangle";

export interface ChipProps {
  label: string;
  /** `"auto"` (default) picks the tone from the label via `CHIP_TONE_BY_LABEL`. */
  tone?: ChipTone | "auto";
  size?: ChipSize;
  shape?: ChipShape;
  icon?: ReactNode;
  /** Shows an × button. */
  onRemove?: () => void;
  /** Shows a restore (↑) button. Ignored when `onRemove` is set. */
  onRestore?: () => void;
  disabled?: boolean;
  /** Tooltip; defaults to the label (useful when it is truncated). */
  title?: string;
  className?: string;
}
