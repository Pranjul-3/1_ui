import type { Channel, ChannelName } from "./channels.types";

/** Id of a channel by name, ignoring case and spaces around it ("WHATSAPP" = "WhatsApp" = "whatsapp "). */
export const findChannelId = (
  channels: readonly Channel[] | undefined,
  name: ChannelName,
): number | undefined => {
  const wanted = name.trim().toLowerCase();
  return channels?.find((c) => c.channel_name.trim().toLowerCase() === wanted)
    ?.id;
};
