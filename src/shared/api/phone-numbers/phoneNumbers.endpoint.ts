import { defineEndpoint } from "../core";
import type {
  PhoneNumbersParams,
  WhatsAppPhoneNumber,
} from "./phoneNumbers.types";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** The API answers `{ data: [...] }`, a bare array, or `{ message }` when empty. */
const parsePhoneNumbers = (raw: unknown): WhatsAppPhoneNumber[] => {
  const list = Array.isArray(raw)
    ? raw
    : isRecord(raw) && Array.isArray(raw.data)
      ? raw.data
      : [];
  return list as WhatsAppPhoneNumber[];
};

// Real warcs path. Dummy response: shared/api/mocks.
export const PHONE_NUMBERS_ENDPOINT = defineEndpoint<
  WhatsAppPhoneNumber[],
  undefined,
  PhoneNumbersParams
>({
  key: "whatsappPhoneNumbers",
  contract: {
    shape: "object",
    keys: { data: "list" },
    nested: {
      data: {
        shape: "list",
        keys: {
          phone_number_id: "string",
          display_phone_number: "string",
          verified_name: "string",
          status: "string",
          quality_rating: "string",
          messaging_limit_tier: "string",
        },
      },
    },
  },
  method: "GET",
  path: ({ tucId, wabaId }) => `wa_onboard/${tucId}/${wabaId}/phoneNumbers`,
  parse: parsePhoneNumbers,
  // The backend answers 404 when a WABA has no numbers yet.
  onNotFound: () => [],
});

/** GET wa_onboard/sync/{tucId}/{wabaId}/phoneNumbers: asks Meta for the WABA's numbers again (warcs sync). */
export const PHONE_NUMBERS_SYNC_ENDPOINT = defineEndpoint<
  { message?: string },
  undefined,
  PhoneNumbersParams
>({
  key: "whatsappPhoneNumbersSync",
  contract: {
    shape: "object",
    keys: { data: "list" },
    nested: {
      data: {
        shape: "list",
        keys: {
          phone_number_id: "string",
          display_phone_number: "string",
          verified_name: "string",
          status: "string",
          quality_rating: "string",
          messaging_limit_tier: "string",
        },
      },
    },
  },
  method: "GET",
  path: ({ tucId, wabaId }) =>
    `wa_onboard/sync/${tucId}/${wabaId}/phoneNumbers`,
});
