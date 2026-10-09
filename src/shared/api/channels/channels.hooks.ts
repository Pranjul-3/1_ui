import { skipToken, useApiQuery } from "../core";
import { TUC_ENDPOINT } from "./channels.endpoint";
import { activeChannelsOf, findChannelId } from "./channels.lookup";
import type { ChannelName } from "./channels.types";

/** The TUC with its channels. They rarely change: cached for the whole session. */
export const useTuc = (tucId: number | undefined) =>
  useApiQuery(TUC_ENDPOINT, tucId ? { tucId } : skipToken, {
    staleTime: Infinity,
  });

/** Id of an active channel on the TUC (warcs: getRCSId / getWhatsAppId), from GET tucs/{tucId}. */
export const useChannelId = (
  tucId: number | undefined,
  name: ChannelName,
): number | undefined =>
  findChannelId(activeChannelsOf(useTuc(tucId).data), name);
