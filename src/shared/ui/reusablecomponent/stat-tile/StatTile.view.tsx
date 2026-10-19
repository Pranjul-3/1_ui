import { FOCUS_KEEP_ATTR, cx } from "@/shared/lib";
import type { StatTileProps } from "./StatTile.types";
import styles from "./StatTile.module.scss";

/** One number with its label and a short hint, tinted in a tone (dashboards, reports, summaries). */
export function StatTile({
  label,
  value,
  hint,
  tone = "neutral",
  icon,
  loading = false,
  onClick,
  selected = false,
  dimmed = false,
  className,
}: StatTileProps) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      className={cx(styles.tile, className)}
      data-tone={tone}
      data-selected={selected || undefined}
      data-dimmed={dimmed || undefined}
      aria-busy={loading || undefined}
      {...(onClick && {
        type: "button" as const,
        onClick,
        "aria-pressed": selected,
        [FOCUS_KEEP_ATTR]: true,
      })}
    >
      <div className={styles.head}>
        {icon && (
          <span className={styles.icon} aria-hidden>
            {icon}
          </span>
        )}
        <span className={styles.label}>{label}</span>
      </div>
      {loading ? (
        <span className={styles.skeleton} />
      ) : (
        <>
          <span className={styles.value}>{value}</span>
          {hint && <span className={styles.hint}>{hint}</span>}
        </>
      )}
    </Tag>
  );
}
