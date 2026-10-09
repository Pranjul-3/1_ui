import { defineEndpoint } from "../core";
import type { WabaDetail, WabaDetailsParams } from "./wabaDetails.types";

const parse = (raw: unknown): WabaDetail[] =>
  Array.isArray(raw) ? (raw as WabaDetail[]) : [];

export const WABA_DETAILS_ENDPOINT = defineEndpoint<
  WabaDetail[],
  undefined,
  WabaDetailsParams
>({
  key: "wabaDetails",
  contract: {
    shape: "list",
    keys: { waba_bot_id: "string", waba_name: "string", is_mm_lite: "boolean" },
  },
  method: "GET",
  path: ({ tucId }) => `business/${tucId}/waba_details`,
  parse,
});
