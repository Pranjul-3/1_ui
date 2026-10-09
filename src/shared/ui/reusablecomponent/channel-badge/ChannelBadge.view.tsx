import type { ReactNode } from "react";
import { MessageCircle, MessagesSquare } from "lucide-react";
import { cx } from "@/shared/lib";
import { Tooltip } from "../tooltip";
import type { ChannelBadgeProps, ChannelKind } from "./ChannelBadge.types";
import styles from "./ChannelBadge.module.scss";

const ICONS: Record<ChannelKind, ReactNode> = {
  whatsapp: <MessageCircle size={16} aria-hidden />,
  rcs: <MessagesSquare size={16} aria-hidden />,
};
const NO_VALUE = "—";

/** A small square badge with the channel's icon in its colours (WhatsApp green, RCS blue). */
export function ChannelBadge({
  channel,
  tooltip,
  fallback = NO_VALUE,
  className,
}: ChannelBadgeProps) {
  const icon = channel ? ICONS[channel] : fallback;
  return (
    <span
      className={cx(styles.channel, className)}
      data-channel={channel ?? undefined}
    >
      {channel && tooltip ? (
        <Tooltip content={tooltip}>
          <span className={styles.icon}>{icon}</span>
        </Tooltip>
      ) : (
        icon
      )}
    </span>
  );
}
