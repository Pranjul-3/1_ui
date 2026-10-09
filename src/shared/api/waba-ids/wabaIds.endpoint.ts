import { defineEndpoint } from "../core";
import type { WabaIdList, WabaIdsParams } from "./wabaIds.types";

/** The API must answer an array of strings; anything else becomes an empty list. */
const parseWabaIds = (raw: unknown): WabaIdList =>
  Array.isArray(raw)
    ? raw.filter((id): id is string => typeof id === "string")
    : [];

// Real warcs path. Dummy response: shared/api/mocks.
export const WABA_IDS_ENDPOINT = defineEndpoint<
  WabaIdList,
  undefined,
  WabaIdsParams
>({
  key: "wabaIds",
  method: "GET",
  path: ({ tucId }) => `business/wa/tuc/${tucId}/wabas`,
  parse: parseWabaIds,
});
