import { cx } from "@/shared/lib";
import { Tooltip } from "../tooltip";
import type { IconBadgeProps } from "./IconBadge.types";
import styles from "./IconBadge.module.scss";

/**
 * A small square (or round) badge holding an icon, tinted in a tone's colour — for a channel, a file
 * type, a role, a provider… Whatever it stands for is decided by the caller.
 */
export function IconBadge({
  icon,
  tone = "neutral",
  size = "md",
  shape = "square",
  tooltip,
  className,
}: IconBadgeProps) {
  const badge = (
    <span
      className={cx(styles.badge, styles[size], styles[shape], className)}
      data-tone={tone}
      role={tooltip ? "img" : undefined}
      aria-label={tooltip}
      aria-hidden={tooltip ? undefined : true}
    >
      {icon}
    </span>
  );
  return tooltip ? <Tooltip content={tooltip}>{badge}</Tooltip> : badge;
}
