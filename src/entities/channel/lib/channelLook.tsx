import type { ReactNode } from "react";
import { MessageCircle, MessagesSquare } from "lucide-react";
import type { ChipTone } from "@/shared/ui/reusablecomponent";

import type { ChannelKey } from "@/shared/api/channels";

export type { ChannelKey };

/**
 * How a channel looks wherever it is shown (with the shared IconBadge / Chip): its icon and colour.
 * The one place that decides it — add a channel here and every badge follows.
 */
const CHANNEL_LOOK: Record<ChannelKey, { icon: ReactNode; tone: ChipTone }> = {
  whatsapp: { icon: <MessageCircle size={16} aria-hidden />, tone: "teal" },
  rcs: { icon: <MessagesSquare size={16} aria-hidden />, tone: "info" },
};

/** Icon + tone for a channel (for `<IconBadge {...channelLook(c)} />`); undefined when unknown. */
export const channelLook = (channel: ChannelKey | null | undefined) =>
  channel ? CHANNEL_LOOK[channel] : undefined;
