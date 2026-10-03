import { skipToken, useApiQuery } from "../core";
import { PROVIDER_DETAIL_ENDPOINT } from "./providerDetail.endpoint";

export const useProviderDetail = (providerId: number | undefined) =>
  useApiQuery(PROVIDER_DETAIL_ENDPOINT, providerId ? { providerId } : skipToken);
