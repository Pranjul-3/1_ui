import { DATE_DROPDOWN_TEXT } from "@/shared/config/constants";
import type { DatePresetId } from "./DateDropdown.types";

export const DATE_PRESET_LABELS: Record<DatePresetId, string> =
  DATE_DROPDOWN_TEXT.presets;

export const ALL_DATE_PRESETS = Object.keys(
  DATE_PRESET_LABELS,
) as DatePresetId[];
