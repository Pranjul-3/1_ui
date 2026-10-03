import { defineEndpoint } from "../core";
import type { TucDetail, TucDetailParams } from "./tucDetail.types";

// Real warcs path. Dummy response: shared/api/mocks.
export const TUC_DETAIL_ENDPOINT = defineEndpoint<TucDetail, undefined, TucDetailParams>({
  key: "tucDetail",
  method: "GET",
  path: ({ tucId }) => `tucs/${tucId}`,
});
