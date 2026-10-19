import { cx } from "@/shared/lib";
import { Tooltip } from "../tooltip";
import type { NameChipProps } from "./NameChip.types";
import styles from "./NameChip.module.scss";

/**
 * A name in a light chip, with an optional coloured circle half over its right end holding an initial
 * (e.g. a status: C = Completed); the circle's tooltip gives the full meaning.
 */
export function NameChip({ label, badge, className }: NameChipProps) {
  return (
    <span
      className={cx(styles.chip, className)}
      data-badge={badge ? true : undefined}
    >
      {label}
      {badge && (
        <Tooltip content={badge.tooltip}>
          <span
            className={styles.badge}
            data-tone={badge.tone}
            data-pulse={badge.pulse || undefined}
            role="img"
            aria-label={badge.tooltip}
          >
            {badge.text}
          </span>
        </Tooltip>
      )}
    </span>
  );
}
