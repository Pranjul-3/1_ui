import { skipToken, useApiQuery } from "../core";
import { WABA_IDS_ENDPOINT } from "./wabaIds.endpoint";

export const useWabaIds = (tucId: number | undefined) =>
  useApiQuery(WABA_IDS_ENDPOINT, tucId ? { tucId } : skipToken);
