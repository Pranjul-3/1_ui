import type { ReactNode } from "react";

export type ToggleVariant = "switch" | "status";
export type ToggleSize = "sm" | "md";

/** Return `{ allowed: false, reason }` from `onChange` to refuse the change with a message. */
export interface ToggleRejection {
  allowed: false;
  reason: string;
}

export type ToggleChangeResult = void | ToggleRejection;

export interface ToggleProps {
  checked: boolean;
  /**
   * Called with the requested value. May be async: a loading state shows until it settles.
   * Throw, or return `{ allowed: false, reason }`, to keep the old value and show a message.
   */
  onChange: (
    checked: boolean,
  ) => ToggleChangeResult | Promise<ToggleChangeResult>;
  /**
   * `"switch"` (default): plain on/off switch.
   * `"status"`: pill that shows its state as text (Active / Inactive by default).
   */
  variant?: ToggleVariant;
  /** Status variant texts. */
  onLabel?: string;
  offLabel?: string;
  label?: ReactNode;
  /** Needed when there is no visible `label`. */
  ariaLabel?: string;
  size?: ToggleSize;
  disabled?: boolean;
  /** External loading (e.g. while the row is being saved elsewhere). */
  loading?: boolean;
  className?: string;
}
