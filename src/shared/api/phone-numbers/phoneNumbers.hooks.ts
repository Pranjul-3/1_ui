import {
  apiEndpointKey,
  skipToken,
  useApiMutation,
  useApiQuery,
} from "../core";
import {
  PHONE_NUMBERS_ENDPOINT,
  PHONE_NUMBERS_SYNC_ENDPOINT,
} from "./phoneNumbers.endpoint";

export const usePhoneNumbers = (
  tucId: number | undefined,
  wabaId: string | undefined,
) =>
  useApiQuery(
    PHONE_NUMBERS_ENDPOINT,
    tucId && wabaId ? { tucId, wabaId } : skipToken,
  );

/** Sync one WABA's numbers with Meta, then reload the phone numbers (only those: the WABA list does not change). */
export const useSyncPhoneNumbers = () =>
  useApiMutation(PHONE_NUMBERS_SYNC_ENDPOINT, {
    invalidate: () => [apiEndpointKey(PHONE_NUMBERS_ENDPOINT)],
  });
