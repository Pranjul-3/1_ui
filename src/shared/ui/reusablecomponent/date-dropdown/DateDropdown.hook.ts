import { useMemo, useState } from "react";
import type { DropdownOption } from "../dropdown";
import { ALL_DATE_PRESETS, DATE_PRESET_LABELS } from "./DateDropdown.config";
import type {
  DateDropdownProps,
  DatePresetId,
  DateRange,
} from "./DateDropdown.types";
import { getPresetRange, isValidRange } from "./lib/dateRange";

const isPresetId = (value: string): value is DatePresetId =>
  value in DATE_PRESET_LABELS;

export function useDateDropdown({
  onChange,
  defaultPreset = "today",
  presets = ALL_DATE_PRESETS,
}: DateDropdownProps) {
  const [preset, setPreset] = useState<DatePresetId>(defaultPreset);
  const [appliedCustom, setAppliedCustom] = useState<DateRange | null>(null);
  const [draft, setDraft] = useState<DateRange | null>(null);

  const options = useMemo<DropdownOption[]>(
    () => presets.map((id) => ({ value: id, label: DATE_PRESET_LABELS[id] })),
    [presets],
  );

  const handlePresetChange = (value: string | null) => {
    if (!value || !isPresetId(value)) return;
    if (value === "custom") {
      // Open the editor starting from the last applied custom range, if any.
      setDraft(appliedCustom ?? getPresetRange("custom", new Date()));
      return;
    }
    setPreset(value);
    setDraft(null);
    onChange({ preset: value, ...getPresetRange(value, new Date()) });
  };

  const updateDraft = (field: keyof DateRange, value: string) =>
    setDraft((prev) => (prev ? { ...prev, [field]: value } : prev));

  const isDraftValid = draft !== null && isValidRange(draft);

  const applyCustom = () => {
    if (!draft || !isValidRange(draft)) return;
    setPreset("custom");
    setAppliedCustom(draft);
    setDraft(null);
    onChange({ preset: "custom", ...draft });
  };

  // Cancelling keeps whatever was selected before opening the editor.
  const cancelCustom = () => setDraft(null);

  return {
    options,
    // While editing, show "Custom range" in the field.
    selectedPreset: draft ? "custom" : preset,
    appliedCustom: preset === "custom" ? appliedCustom : null,
    draft,
    isEditingCustom: draft !== null,
    isDraftValid,
    today: getPresetRange("today", new Date()).to,
    handlePresetChange,
    updateDraft,
    applyCustom,
    cancelCustom,
  };
}
