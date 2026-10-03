import { skipToken, useApiQuery } from "../core";
import { PHONE_NUMBERS_ENDPOINT } from "./phoneNumbers.endpoint";

export const usePhoneNumbers = (tucId: number | undefined, wabaId: string | undefined) =>
  useApiQuery(PHONE_NUMBERS_ENDPOINT, tucId && wabaId ? { tucId, wabaId } : skipToken);
