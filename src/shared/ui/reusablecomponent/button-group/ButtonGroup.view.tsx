import type { ReactNode } from "react";
import { cx } from "@/shared/lib";
import styles from "./ButtonGroup.module.scss";

export interface ButtonGroupProps {
  children: ReactNode;
  /** Accessible name of the group (e.g. "Actions for Flash sale"). */
  ariaLabel?: string;
  className?: string;
}

/**
 * Buttons joined into one control with thin separators (e.g. row actions: Preview | Pause | ⋯).
 * Put shared `Button`s (ghost) and / or a `RowActions` inside; their own borders and corners are flattened.
 */
export function ButtonGroup({
  children,
  ariaLabel,
  className,
}: ButtonGroupProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cx(styles.root, className)}
    >
      {children}
    </div>
  );
}
