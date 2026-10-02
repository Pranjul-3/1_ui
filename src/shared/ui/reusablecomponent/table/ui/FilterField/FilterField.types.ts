import type { FilterMode, FilterOption, FilterType } from "../../Table.types";

export interface FilterFieldProps {
  /** For multi-select, the selected values joined with `MULTI_VALUE_DELIMITER`. */
  value: string;
  onChange: (value: string) => void;
  options?: FilterOption[];
  /** Shown in the default placeholder: "Filter by {label}". */
  label?: string;
  placeholder?: string;
  filterType?: FilterType;
  filterMode?: FilterMode;
  isMultiSelect?: boolean;
  disabled?: boolean;
  className?: string;
}
