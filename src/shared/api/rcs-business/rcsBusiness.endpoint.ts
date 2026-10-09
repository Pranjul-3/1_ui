import { defineEndpoint } from "../core";
import type {
  RcsBusinessParams,
  RcsBusinessResponse,
} from "./rcsBusiness.types";

// Real warcs path. Dummy response: shared/api/mocks.
export const RCS_BUSINESS_ENDPOINT = defineEndpoint<
  RcsBusinessResponse,
  undefined,
  RcsBusinessParams
>({
  key: "rcsBusiness",
  method: "GET",
  path: ({ tucId, channelId }) =>
    `business/rcs/tuc/${tucId}/channel/${channelId}/get_business`,
});
