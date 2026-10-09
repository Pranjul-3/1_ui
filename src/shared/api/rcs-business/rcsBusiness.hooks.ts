import { skipToken, useApiQuery } from "../core";
import { RCS_BUSINESS_ENDPOINT } from "./rcsBusiness.endpoint";

/** Sender profiles with their message types / providers / bot ids for a TUC. */
export const useRcsBusiness = (
  tucId: number | undefined,
  channelId: number | undefined,
) =>
  useApiQuery(
    RCS_BUSINESS_ENDPOINT,
    tucId && channelId ? { tucId, channelId } : skipToken,
  );
