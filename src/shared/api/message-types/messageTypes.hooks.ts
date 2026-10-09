import { skipToken, useApiQuery } from "../core";
import { MESSAGE_TYPES_ENDPOINT } from "./messageTypes.endpoint";

export const useMessageTypes = (providerId: number | undefined) =>
  useApiQuery(MESSAGE_TYPES_ENDPOINT, providerId ? { providerId } : skipToken, {
    staleTime: Infinity,
  });
