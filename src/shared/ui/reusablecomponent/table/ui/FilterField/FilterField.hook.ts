import { useCallback, useMemo, useRef, useState } from "react";
import { useClickOutside } from "@/shared/lib";
import { joinMultiValue, splitMultiValue } from "../../lib";
import type { FilterOption } from "../../Table.types";
import type { FilterFieldProps } from "./FilterField.types";

const NO_OPTIONS: FilterOption[] = [];

export function useFilterField({
  value,
  onChange,
  options = NO_OPTIONS,
  filterMode = "both",
  isMultiSelect = false,
  disabled = false,
}: FilterFieldProps) {
  const [isOpen, setOpen] = useState(false);
  // `null` = not typing, so the input shows the current value.
  const [searchTerm, setSearchTerm] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Multi-select is always picked from the list, never typed.
  const allowsTyping = !isMultiSelect && filterMode !== "dropdown";
  const hasDropdown = (isMultiSelect || filterMode !== "text") && options.length > 0;

  const selectedValues = useMemo(() => (isMultiSelect ? splitMultiValue(value) : []), [isMultiSelect, value]);
  const labelOf = useCallback((v: string) => options.find((o) => o.value === v)?.label ?? v, [options]);

  const visibleOptions = useMemo(() => {
    const needle = searchTerm?.trim().toLowerCase();
    if (!needle) return options;
    return options.filter((o) => o.label.toLowerCase().includes(needle) || o.value.toLowerCase().includes(needle));
  }, [options, searchTerm]);

  const close = useCallback(() => {
    setOpen(false);
    setSearchTerm(null);
  }, []);
  useClickOutside([containerRef], close, isOpen);

  const open = () => {
    if (!disabled && hasDropdown) setOpen(true);
  };

  const toggleOpen = () => (isOpen ? close() : open());

  const handleInput = (text: string) => {
    setSearchTerm(text);
    if (allowsTyping) onChange(text);
    if (text.trim()) open();
  };

  const isSelected = (option: FilterOption) =>
    isMultiSelect ? selectedValues.includes(option.value) : option.value === value;

  const selectOption = (option: FilterOption) => {
    if (isMultiSelect) {
      // Stay open so several options can be picked.
      const next = isSelected(option)
        ? selectedValues.filter((v) => v !== option.value)
        : [...selectedValues, option.value];
      onChange(joinMultiValue(next));
      return;
    }
    onChange(option.value);
    close();
    inputRef.current?.blur();
  };

  const removeValue = (v: string) => onChange(joinMultiValue(selectedValues.filter((s) => s !== v)));

  const clear = () => {
    onChange("");
    setSearchTerm(null);
    if (!isMultiSelect) inputRef.current?.focus();
  };

  const displayValue = searchTerm ?? (filterMode === "dropdown" && value ? labelOf(value) : value);

  return {
    containerRef,
    inputRef,
    isOpen: isOpen && hasDropdown,
    searchTerm: searchTerm ?? "",
    allowsTyping,
    hasDropdown,
    selectedValues,
    visibleOptions,
    displayValue,
    labelOf,
    isSelected,
    open,
    toggleOpen,
    close,
    handleInput,
    selectOption,
    removeValue,
    clear,
  };
}
