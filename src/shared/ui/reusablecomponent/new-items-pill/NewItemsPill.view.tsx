import { ArrowUp } from "lucide-react";
import { NEW_ITEMS_PILL_TEXT as T } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import type { NewItemsPillProps } from "./NewItemsPill.types";
import styles from "./NewItemsPill.module.scss";

/**
 * "(12) new campaigns │ Show ↑": floats at the bottom centre of its (positioned) parent — a white
 * capsule, the count in a soft bubble, and the action as its own segment. New items wait behind it instead of being pushed into a list the user is reading.
 */
export function NewItemsPill({
  label,
  count,
  onShow,
  actionLabel = T.show,
  ariaLabel,
  className,
}: NewItemsPillProps) {
  const name =
    ariaLabel ??
    [count, label].filter((x) => x !== undefined).join(" ") +
      `. ${actionLabel}`;
  const countBubble = count !== undefined && (
    <span key={count} className={styles.count}>
      {count}
    </span>
  );

  return (
    <button
      type="button"
      className={cx(styles.pill, className)}
      onClick={onShow}
      aria-label={name}
    >
      <span className={styles.main}>
        {countBubble}
        <span className={styles.label}>{label}</span>
      </span>
      <span className={styles.action}>
        {actionLabel}
        <ArrowUp size={13} aria-hidden />
      </span>
    </button>
  );
}
