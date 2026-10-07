import type { ReactNode } from "react";

export interface PillOption {
  value: string;
  /** Short text on the pill (e.g. "M", "Jan", "15"). */
  label: ReactNode;
  /** Full name for screen readers and the native hover title (e.g. "Monday"). */
  title?: string;
}

export interface PillSelectProps {
  options: PillOption[];
  /** Selected values (multi-select). */
  value: string[];
  onChange: (value: string[]) => void;
  /** Accessible name of the group (and the visible label when `label` is not given). */
  ariaLabel: string;
  label?: string;
  required?: boolean;
  /** Lay the pills out in this many equal columns (e.g. 7 for a calendar); otherwise they wrap. */
  columns?: number;
  /** Round pills of equal width (days, dates) instead of text-width pills. */
  round?: boolean;
  /** Columns on phones (defaults to `columns`). */
  columnsSm?: number;
  /** "tiles": rounded tiles stretched to fill the width; "strip": one joined bar of segments (e.g. months). */
  layout?: "pills" | "tiles" | "strip";
  /** "sm": smaller pills for dense grids (dates, months). Default "md". */
  size?: "sm" | "md";
  error?: string;
  className?: string;
}
