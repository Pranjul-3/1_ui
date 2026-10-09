import { defineEndpoint } from "../core";
import type { TucChannel, TucDetail, TucParams } from "./channels.types";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** Keeps only well-formed channels; anything else becomes a TUC with no channels. */
const parseTuc = (raw: unknown): TucDetail => {
  const tuc = isRecord(raw) ? raw : {};
  const channels = Array.isArray(tuc.channels)
    ? tuc.channels.filter(
        (c): c is TucChannel =>
          isRecord(c) &&
          typeof c.id === "number" &&
          typeof c.channel_name === "string",
      )
    : [];
  return {
    id: typeof tuc.id === "number" ? tuc.id : 0,
    name: typeof tuc.name === "string" ? tuc.name : "",
    channels,
    is_child_tuc:
      typeof tuc.is_child_tuc === "number" ? tuc.is_child_tuc : undefined,
  };
};

/** GET tucs/{tucId}: the channels active on this TUC, with their ids. Dummy response: shared/api/mocks. */
export const TUC_ENDPOINT = defineEndpoint<TucDetail, undefined, TucParams>({
  key: "tuc",
  contract: {
    shape: "object",
    keys: { id: "number", channels: "list" },
    nested: {
      channels: {
        shape: "list",
        keys: {
          id: "number",
          channel_name: "string",
          status: "number",
          "is_embedded?": "boolean",
        },
      },
    },
  },
  method: "GET",
  path: ({ tucId }) => `tucs/${tucId}`,
  parse: parseTuc,
});
