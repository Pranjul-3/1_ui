export type DurationUnit = "d" | "h" | "m";

export interface DurationFieldProps {
  /** Duration in seconds. */
  value: number;
  onChange: (seconds: number) => void;
  label?: string;
  required?: boolean;
  /** Units shown, largest first. Default days, hours, minutes. */
  units?: DurationUnit[];
  /** Quick-pick chips under the field, in seconds; `[]` hides them. */
  presets?: number[];
  error?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
}
