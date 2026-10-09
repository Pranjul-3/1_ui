import { TABLE_FILTER_TEXT } from "@/shared/config/constants";
import { Dropdown, type DropdownOption } from "../../../dropdown";
import { TextField } from "../../../text-field";
import {
  MULTI_VALUE_DELIMITER,
  TABLE_FILTER_VISIBLE_CHIPS,
} from "../../config/constants";
import type { FilterFieldProps } from "./FilterField.types";

/**
 * One filter input, built from the shared components:
 * - date → TextField (type date)
 * - free text (`text`, or no options) → TextField
 * - options (`dropdown` / `both`, single or multi) → Dropdown (searchable; its menu is portalled, so it never opens under the panel buttons)
 */
export function FilterField(props: FilterFieldProps) {
  const {
    value,
    onChange,
    label,
    placeholder,
    filterType,
    filterMode = "both",
    options = [],
    isMultiSelect = false,
    disabled = false,
    className,
  } = props;
  const resolvedPlaceholder =
    placeholder ??
    TABLE_FILTER_TEXT.placeholder(
      label ??
        (filterType === "date"
          ? TABLE_FILTER_TEXT.dateLabel
          : TABLE_FILTER_TEXT.defaultLabel),
    );

  if (filterType === "date") {
    return (
      <TextField
        type="date"
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={resolvedPlaceholder}
        name={label}
        className={className}
      />
    );
  }

  const usesOptions =
    options.length > 0 && (isMultiSelect || filterMode !== "text");
  if (!usesOptions) {
    return (
      <TextField
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={resolvedPlaceholder}
        clearable
        name={label}
        className={className}
      />
    );
  }

  const dropdownOptions: DropdownOption[] = options.map((o) => ({
    value: o.value,
    label: o.label,
  }));
  return isMultiSelect ? (
    <Dropdown
      multiple
      maxVisibleChips={TABLE_FILTER_VISIBLE_CHIPS}
      options={dropdownOptions}
      value={value ? value.split(MULTI_VALUE_DELIMITER) : []}
      onChange={(values) => onChange(values.join(MULTI_VALUE_DELIMITER))}
      placeholder={resolvedPlaceholder}
      disabled={disabled}
      searchable
      name={label}
      className={className}
    />
  ) : (
    <Dropdown
      options={dropdownOptions}
      value={value || null}
      onChange={(next) => onChange(next ?? "")}
      placeholder={resolvedPlaceholder}
      disabled={disabled}
      searchable
      name={label}
      className={className}
    />
  );
}
