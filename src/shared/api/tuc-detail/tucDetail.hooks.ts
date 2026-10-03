import { skipToken, useApiQuery } from "../core";
import { TUC_DETAIL_ENDPOINT } from "./tucDetail.endpoint";
import type { TucChannel, TucDetail } from "./tucDetail.types";

/** Pass `undefined` while the id is unknown; the request waits instead of failing. */
export const useTucDetail = (tucId: number | undefined) => useApiQuery(TUC_DETAIL_ENDPOINT, tucId ? { tucId } : skipToken);

/** WhatsApp channel with embedded signup turned on, if this TUC has one. */
export const findEmbeddedWhatsAppChannel = (tuc: TucDetail): TucChannel | undefined =>
  tuc.channels?.find((channel) => channel.channel_name.toUpperCase() === "WHATSAPP" && channel.is_embedded);
