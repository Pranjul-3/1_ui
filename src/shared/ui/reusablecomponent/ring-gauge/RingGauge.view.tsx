import type { CSSProperties } from "react";
import { FOCUS_KEEP_ATTR, cx } from "@/shared/lib";
import type { RingGaugeProps } from "./RingGauge.types";
import styles from "./RingGauge.module.scss";

/** Gap between segments, in px along the ring. */
const GAP = 2;

/**
 * A donut split into coloured parts of a whole, with a value in the middle. With `onSelect`, a click on a
 * part focuses it (the rest dims); the caller shows that part's detail in the middle.
 */
export function RingGauge({
  segments,
  center,
  badge,
  caption,
  ariaLabel,
  size = 96,
  thickness = 10,
  active = false,
  selected = null,
  onSelect,
  className,
}: RingGaugeProps) {
  const focused =
    selected === null
      ? []
      : typeof selected === "string"
        ? [selected]
        : selected;
  const visible = segments.filter((s) => s.value > 0);
  const total = visible.reduce((n, s) => n + s.value, 0);
  // Room for the focused part to grow outwards.
  const r = (size - thickness) / 2 - 3;
  const length = 2 * Math.PI * r;
  const gap = visible.length > 1 ? GAP : 0;
  let start = 0;

  return (
    <div
      className={cx(styles.ring, className)}
      style={{ width: size, height: size }}
      data-active={active || undefined}
      data-focused={focused.length ? true : undefined}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        role="img"
        aria-label={ariaLabel}
      >
        <circle
          className={styles.track}
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={thickness}
        />
        {total > 0 &&
          visible.map((s) => {
            const arc = (s.value / total) * length;
            const offset = start;
            start += arc;
            return (
              <circle
                key={s.id}
                className={styles.segment}
                data-tone={s.tone}
                data-selected={focused.includes(s.id) || undefined}
                data-clickable={onSelect ? true : undefined}
                {...(onSelect && { [FOCUS_KEEP_ATTR]: true })}
                cx={size / 2}
                cy={size / 2}
                r={r}
                strokeWidth={thickness}
                strokeDasharray={`${Math.max(0.5, arc - gap)} ${length}`}
                strokeDashoffset={-offset}
                onClick={
                  onSelect
                    ? (e) => {
                        e.stopPropagation();
                        onSelect(
                          focused.length === 1 && focused[0] === s.id
                            ? null
                            : s.id,
                        );
                      }
                    : undefined
                }
              >
                <title>{s.label}</title>
              </circle>
            );
          })}
      </svg>
      {/* Sizes follow the ring (--size), so a long value never spills over it. */}
      <span
        className={styles.center}
        style={{ "--size": `${size}px` } as CSSProperties}
      >
        <strong>{center}</strong>
        {badge && (
          <span
            className={styles.badge}
            data-tone={
              focused.length === 1
                ? segments.find((s) => s.id === focused[0])?.tone
                : undefined
            }
          >
            {badge}
          </span>
        )}
        {caption && <small>{caption}</small>}
      </span>
    </div>
  );
}
