import { defineEndpoint } from "../core";
import type { Channel } from "./channels.types";

// Real warcs path. Dummy response: shared/api/mocks.
export const CHANNELS_ENDPOINT = defineEndpoint<Channel[]>({
  key: "channels",
  method: "GET",
  path: () => "channels",
  parse: (raw) => (Array.isArray(raw) ? (raw as Channel[]) : []),
});
