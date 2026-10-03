import { defineEndpoint } from "../core";
import type { ProviderDetail, ProviderDetailParams } from "./providerDetail.types";

// Real warcs path. Dummy response: shared/api/mocks.
export const PROVIDER_DETAIL_ENDPOINT = defineEndpoint<ProviderDetail, undefined, ProviderDetailParams>({
  key: "providerDetail",
  method: "GET",
  path: ({ providerId }) => `providers/${providerId}`,
});
