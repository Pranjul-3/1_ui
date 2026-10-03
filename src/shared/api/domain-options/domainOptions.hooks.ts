import { skipToken, useApiQuery } from "../core";
import { DOMAIN_OPTIONS_ENDPOINT } from "./domainOptions.endpoint";

export const useDomainOptions = (tucId: number | undefined) =>
  useApiQuery(DOMAIN_OPTIONS_ENDPOINT, tucId ? { tucId } : skipToken);
