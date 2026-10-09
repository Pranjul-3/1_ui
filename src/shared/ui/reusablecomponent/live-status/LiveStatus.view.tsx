import { cx } from "@/shared/lib";
import { Tooltip } from "../tooltip";
import type { LiveStatusProps } from "./LiveStatus.types";
import styles from "./LiveStatus.module.scss";

/**
 * A small status pill for data that refreshes by itself: green with a rippling dot while live, grey when
 * idle, red when the last refresh failed. The tooltip says when it last updated.
 */
export function LiveStatus({
  state,
  label,
  tooltip,
  className,
}: LiveStatusProps) {
  return (
    <Tooltip content={tooltip}>
      <span
        className={cx(styles.pill, className)}
        data-state={state}
        role="status"
        aria-label={tooltip}
        tabIndex={0}
      >
        <span className={styles.dot} data-state={state} aria-hidden />
        {label}
      </span>
    </Tooltip>
  );
}
