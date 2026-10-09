import { cx } from "@/shared/lib";
import type { StatusRowProps } from "./StatusRow.types";
import styles from "./StatusRow.module.scss";

/**
 * One line of a list (an <li>): a status rail on the left edge in the tone's colour, a hover tint, a
 * selected look that stays in view while the list scrolls, and a short highlight when it is new. The
 * content and its columns come from the caller (pass a grid layout via `className`).
 */
export function StatusRow({
  tone,
  selected,
  fresh,
  className,
  children,
  ...rest
}: StatusRowProps) {
  return (
    <li
      {...rest}
      className={cx(styles.row, fresh && styles.rowFresh, className)}
      data-tone={tone}
      data-selected={selected || undefined}
    >
      {children}
    </li>
  );
}
