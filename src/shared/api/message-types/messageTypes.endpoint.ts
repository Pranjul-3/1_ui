import { defineEndpoint } from "../core";
import type { MessageType, MessageTypesParams } from "./messageTypes.types";

// Real warcs path. Dummy response: shared/api/mocks.
export const MESSAGE_TYPES_ENDPOINT = defineEndpoint<
  MessageType[],
  undefined,
  MessageTypesParams
>({
  key: "messageTypes",
  method: "GET",
  path: ({ providerId }) => `msg_type_mapping/${providerId}/msgtypes`,
  parse: (raw) => (Array.isArray(raw) ? (raw as MessageType[]) : []),
});
