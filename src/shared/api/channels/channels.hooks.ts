import { useApiQuery } from "../core";
import { CHANNELS_ENDPOINT } from "./channels.endpoint";
import { findChannelId } from "./channels.lookup";
import type { ChannelName } from "./channels.types";

/** Channels rarely change: cache for the whole session. */
export const useChannels = () => useApiQuery(CHANNELS_ENDPOINT, undefined, { staleTime: Infinity });

/** Id of a channel by name (warcs: getRCSId / getWhatsAppId). */
export const useChannelId = (name: ChannelName): number | undefined =>
  findChannelId(useChannels().data, name);
