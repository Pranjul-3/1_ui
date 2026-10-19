import type { CSSProperties } from "react";
import { FOCUS_KEEP_ATTR, cx } from "@/shared/lib";
import type { FunnelBarsProps } from "./FunnelBars.types";
import styles from "./FunnelBars.module.scss";

/** Horizontal bars, each as wide as its share of the largest: shows where a flow loses people. */
export function FunnelBars({
  bars,
  ariaLabel,
  max,
  selected = [],
  onSelect,
  className,
}: FunnelBarsProps) {
  const full = max ?? Math.max(0, ...bars.map((b) => b.value));
  return (
    <ul
      className={cx(styles.list, className)}
      aria-label={ariaLabel}
      data-focused={selected.length ? true : undefined}
    >
      {bars.map((b) => (
        <li
          key={b.id}
          className={styles.row}
          data-selected={selected.includes(b.id) || undefined}
          data-clickable={onSelect ? true : undefined}
          onClick={
            onSelect
              ? () =>
                  onSelect(
                    selected.length === 1 && selected[0] === b.id ? null : b.id,
                  )
              : undefined
          }
          {...(onSelect && { [FOCUS_KEEP_ATTR]: true })}
        >
          <span className={styles.label}>{b.label}</span>
          <span className={styles.track}>
            <span
              className={styles.fill}
              data-tone={b.tone ?? "neutral"}
              style={
                { "--share": full > 0 ? b.value / full : 0 } as CSSProperties
              }
            />
          </span>
          <span className={styles.value}>
            <strong>{b.valueText}</strong>
            {b.badge && (
              <span className={styles.badge} data-tone={b.tone ?? "neutral"}>
                {b.badge}
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
