import { defineEndpoint } from "../core";
import type { WabaDetail, WabaDetailsParams } from "./wabaDetails.types";

const parse = (raw: unknown): WabaDetail[] => (Array.isArray(raw) ? (raw as WabaDetail[]) : []);

export const WABA_DETAILS_ENDPOINT = defineEndpoint<WabaDetail[], undefined, WabaDetailsParams>({
  key: "wabaDetails",
  method: "GET",
  path: ({ tucId }) => `business/${tucId}/waba_details`,
  parse,
});
