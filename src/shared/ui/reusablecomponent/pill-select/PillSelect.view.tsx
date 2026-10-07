import type { CSSProperties } from "react";
import { cx } from "@/shared/lib";
import type { PillSelectProps } from "./PillSelect.types";
import styles from "./PillSelect.module.scss";

/**
 * Multi-select as a row (or grid) of toggle pills, e.g. week days, months, dates of the month.
 * The selection keeps the options' order.
 */
export function PillSelect({
  options,
  value,
  onChange,
  ariaLabel,
  label,
  required,
  columns,
  round,
  columnsSm,
  layout = "pills",
  size = "md",
  error,
  className,
}: PillSelectProps) {
  const toggle = (v: string) =>
    onChange(
      options
        .map((o) => o.value)
        .filter((o) => (o === v ? !value.includes(v) : value.includes(o))),
    );

  return (
    <div className={cx(styles.root, className)}>
      {label && (
        <span className={styles.label}>
          {label}
          {required && (
            <span className={styles.required} aria-hidden>
              {" "}
              *
            </span>
          )}
        </span>
      )}
      <div
        role="group"
        aria-label={ariaLabel}
        className={cx(
          styles.pills,
          !!columns && styles.grid,
          round && styles.round,
          size === "sm" && styles.sm,
          layout !== "pills" && styles[layout],
        )}
        style={
          columns
            ? ({
                "--columns": columns,
                "--columns-sm": columnsSm ?? columns,
              } as CSSProperties)
            : undefined
        }
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className={styles.pill}
            aria-pressed={value.includes(o.value)}
            aria-label={o.title}
            title={o.title}
            onClick={() => toggle(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}
