import { useId, type KeyboardEvent } from "react";
import { DURATION_FIELD_TEXT as T } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { DEFAULT_DURATION_PRESETS, DURATION_MAX } from "./DurationField.config";
import type { DurationFieldProps, DurationUnit } from "./DurationField.types";
import styles from "./DurationField.module.scss";

const UNIT_SECONDS: Record<DurationUnit, number> = { d: 86400, h: 3600, m: 60 };

/** Seconds → { d, h, m } for the given units (the largest unit takes the rest). */
const split = (seconds: number, units: DurationUnit[]) => {
  let rest = Math.max(0, Math.floor(seconds));
  const out: Partial<Record<DurationUnit, number>> = {};
  units.forEach((u) => {
    out[u] = Math.floor(rest / UNIT_SECONDS[u]);
    rest -= (out[u] ?? 0) * UNIT_SECONDS[u];
  });
  return out;
};

/**
 * A duration as one field with a part per unit ([ 0 d ][ 1 h ][ 30 min ]): type any value or use ↑ / ↓,
 * plus optional quick-pick chips. The value is plain seconds.
 */
export function DurationField({
  value,
  onChange,
  label,
  required,
  units = ["d", "h", "m"],
  presets = DEFAULT_DURATION_PRESETS,
  error,
  name,
  disabled,
  className,
}: DurationFieldProps) {
  const id = useId();
  const parts = split(value, units);
  const set = (unit: DurationUnit, n: number) => {
    const next = {
      ...parts,
      [unit]: Math.min(Math.max(0, Math.floor(n) || 0), DURATION_MAX[unit]),
    };
    onChange(
      units.reduce((sum, u) => sum + (next[u] ?? 0) * UNIT_SECONDS[u], 0),
    );
  };
  const step =
    (unit: DurationUnit) => (event: KeyboardEvent<HTMLInputElement>) => {
      const delta =
        event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0;
      if (!delta) return;
      event.preventDefault();
      set(unit, (parts[unit] ?? 0) + delta);
    };

  return (
    <div className={cx(styles.root, className)}>
      {label && (
        <span id={`${id}-label`} className={styles.label}>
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
        aria-labelledby={label ? `${id}-label` : undefined}
        className={cx(
          styles.field,
          !!error && styles.invalid,
          disabled && styles.disabled,
        )}
      >
        {units.map((u) => (
          <label key={u} className={styles.part}>
            <input
              type="text"
              inputMode="numeric"
              value={String(parts[u] ?? 0)}
              onChange={(event) =>
                set(u, Number(event.target.value.replace(/\D/g, "")))
              }
              onKeyDown={step(u)}
              onFocus={(event) => event.target.select()}
              aria-label={T.units[u]}
              name={name ? `${name}-${u}` : undefined}
              disabled={disabled}
              size={2}
            />
            <span className={styles.unit}>{T.short[u]}</span>
          </label>
        ))}
      </div>
      {presets.length > 0 && (
        <div className={styles.presets} role="group" aria-label={T.presets}>
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              className={styles.preset}
              aria-pressed={p === value}
              onClick={() => onChange(p)}
              disabled={disabled}
            >
              {T.format(p)}
            </button>
          ))}
        </div>
      )}
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}
