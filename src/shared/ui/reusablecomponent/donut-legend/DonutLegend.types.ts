import type { ReactNode } from "react";
import type { ChipTone } from "../chip";

/** One part of an item, shown while it is focused (e.g. unique vs repeat clicks). */
export interface DonutLegendPart {
  label: string;
  value: number;
  valueText: string;
}

export interface DonutLegendItem {
  id: string;
  /** Full text (shown cut in the list, whole in the tooltip). */
  label: string;
  value: number;
  /** Formatted value, e.g. "1,040". */
  valueText: string;
  /** Opens under the line while it is focused: a split bar and one block per part. */
  breakdown?: DonutLegendPart[];
}

export interface DonutLegendProps {
  items: DonutLegendItem[];
  ariaLabel: string;
  /** Middle of the donut when nothing is focused, e.g. the total. */
  totalText: string;
  /** Small word under the middle value, e.g. "clicks". */
  totalCaption: string;
  /** An item's share of the whole, formatted, e.g. "42%". */
  percent: (value: number, total: number) => string;
  /** Small word under a focused item's value, e.g. "of clicks". */
  shareCaption: string;
  /** Colours given to the items in order (wraps around). */
  tones?: ChipTone[];
  /** List labels longer than this are cut (tooltip shows the rest). */
  labelMax?: number;
  /** Cut long labels at the end (default) or in the middle (links). */
  labelCut?: "end" | "middle";
  emptyText?: ReactNode;
  /** Items with their own colour and slice; the rest stay in the (scrolling) list in grey and share one
   *  "Other (n)" slice. Default 5. */
  maxItems?: number;
  /** Donut size in px. Default 140. */
  size?: number;
  className?: string;
}
