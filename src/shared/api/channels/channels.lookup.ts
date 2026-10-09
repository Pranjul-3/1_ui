import type { ChannelName, TucChannel, TucDetail } from "./channels.types";

/** Channel status meaning "active" (GET tucs/{tucId}). */
export const ACTIVE_CHANNEL_STATUS = 1;

const sameName = (
  channel: Pick<TucChannel, "channel_name">,
  name: ChannelName,
) => channel.channel_name.trim().toLowerCase() === name.trim().toLowerCase();

/** The TUC's active channels (none until it has loaded). */
export const activeChannelsOf = (tuc: TucDetail | undefined): TucChannel[] =>
  tuc?.channels.filter((c) => c.status === ACTIVE_CHANNEL_STATUS) ?? [];

/** A channel by name, ignoring case and spaces around it ("WHATSAPP" = "WhatsApp" = "whatsapp "). */
export const findChannel = (
  channels: readonly TucChannel[] | undefined,
  name: ChannelName,
): TucChannel | undefined => channels?.find((c) => sameName(c, name));

/** Id of a channel by name (see findChannel). */
export const findChannelId = (
  channels: readonly TucChannel[] | undefined,
  name: ChannelName,
): number | undefined => findChannel(channels, name)?.id;
