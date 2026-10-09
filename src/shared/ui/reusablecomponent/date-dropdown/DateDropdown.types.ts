export type DatePresetId =
  "today" | "yesterday" | "last7Days" | "thisMonth" | "lastMonth" | "custom";

/** Inclusive range of the browser's local calendar days, as `YYYY-MM-DD`. */
export interface DateRange {
  from: string;
  to: string;
}

export interface DateRangeSelection extends DateRange {
  preset: DatePresetId;
}

export interface DateDropdownProps {
  onChange: (selection: DateRangeSelection) => void;
  /** Preset selected on mount. Default `"today"`. Not emitted until the user changes it. */
  defaultPreset?: DatePresetId;
  /** Which presets to offer, in order. Default: all. */
  presets?: DatePresetId[];
  label?: string;
  disabled?: boolean;
  className?: string;
}
