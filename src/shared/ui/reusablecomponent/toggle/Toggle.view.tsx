import { TOGGLE_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { useToggle } from "./Toggle.hook";
import type { ToggleProps } from "./Toggle.types";
import styles from "./Toggle.module.scss";

/**
 * One toggle for the whole app:
 * - `<Toggle checked onChange />`: plain switch
 * - `<Toggle variant="status" checked onChange />`: Active / Inactive pill
 */
export function Toggle(props: ToggleProps) {
  const {
    checked,
    variant = "switch",
    onLabel = TOGGLE_TEXT.active,
    offLabel = TOGGLE_TEXT.inactive,
    label,
    ariaLabel,
    size = "md",
    className,
  } = props;
  const t = useToggle(props);
  const stateText = t.isBusy
    ? TOGGLE_TEXT.updating
    : checked
      ? onLabel
      : offLabel;

  return (
    <div className={cx(styles.root, className)}>
      <div className={styles.row}>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-busy={t.isBusy || undefined}
          aria-labelledby={label ? t.labelId : undefined}
          aria-label={
            label
              ? undefined
              : (ariaLabel ?? (variant === "status" ? stateText : undefined))
          }
          aria-describedby={t.message ? t.messageId : undefined}
          disabled={t.isDisabled}
          onClick={t.toggle}
          className={cx(
            styles.toggle,
            styles[variant],
            styles[size],
            checked && styles.on,
            t.isBusy && styles.busy,
          )}
        >
          {variant === "status" && (
            <span className={styles.statusText}>{stateText}</span>
          )}
          <span className={styles.thumb} aria-hidden />
        </button>
        {label && (
          <span id={t.labelId} className={styles.label}>
            {label}
          </span>
        )}
      </div>
      {t.message && (
        <p id={t.messageId} className={styles.message} role="alert">
          {t.message}
        </p>
      )}
    </div>
  );
}
