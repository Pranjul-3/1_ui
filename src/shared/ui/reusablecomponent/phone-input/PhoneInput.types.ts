export interface PhoneInputProps {
  /** Full number with the country code, e.g. "+911234567890". May contain [variables]. */
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  helperText?: string;
  /** ISO country used when the value has no code yet. Default: the browser's region. */
  defaultCountry?: string;
  className?: string;
}
