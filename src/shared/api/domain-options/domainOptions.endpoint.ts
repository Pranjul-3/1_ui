import { defineEndpoint } from "../core";
import type { DomainList, DomainOptionsParams } from "./domainOptions.types";

// Real warcs path. Dummy response: shared/api/mocks.
export const DOMAIN_OPTIONS_ENDPOINT = defineEndpoint<
  DomainList,
  undefined,
  DomainOptionsParams
>({
  key: "domainOptions",
  method: "GET",
  path: ({ tucId }) => `domain/tuc/${tucId}`,
  parse: (raw) =>
    Array.isArray(raw)
      ? raw.filter((d): d is string => typeof d === "string")
      : [],
});
