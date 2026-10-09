import { ArrowDown } from "lucide-react";
import { NEW_ITEMS_PILL_TEXT as T } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import type { NewItemsPillProps } from "./NewItemsPill.types";
import styles from "./NewItemsPill.module.scss";

/**
 * "↓ 12 new campaigns │ Show": floats at the bottom centre of its (positioned) parent. New items wait
 * behind it instead of being pushed into a list the user is reading.
 */
export function NewItemsPill({
  label,
  onShow,
  actionLabel = T.show,
  className,
}: NewItemsPillProps) {
  return (
    <button
      type="button"
      className={cx(styles.pill, className)}
      onClick={onShow}
    >
      <ArrowDown size={14} aria-hidden />
      {label}
      <span className={styles.action}>{actionLabel}</span>
    </button>
  );
}
