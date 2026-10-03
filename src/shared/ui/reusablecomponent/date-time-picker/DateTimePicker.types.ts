export interface DateTimePickerProps {
  /** `yyyy-MM-dd HH:mm:ss` in the browser's local time, or "" when empty. */
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  helperText?: string;
  /** Earlier dates / times are disabled. Pass `"now"` for the current browser time (re-read on every open). */
  min?: Date | "now";
  className?: string;
}

/** Local date-time parts (month is 0-based like `Date`). */
export interface DateTimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}
