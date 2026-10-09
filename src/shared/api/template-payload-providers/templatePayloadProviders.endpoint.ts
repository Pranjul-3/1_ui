import { defineEndpoint } from "../core";
import type { TemplatePayloadProvider } from "./templatePayloadProviders.types";

// Real warcs path. Dummy response: shared/api/mocks.
export const TEMPLATE_PAYLOAD_PROVIDERS_ENDPOINT = defineEndpoint<
  TemplatePayloadProvider[]
>({
  key: "templatePayloadProviders",
  method: "GET",
  path: () => "providers/template_payload_type",
  parse: (raw) =>
    Array.isArray(raw) ? (raw as TemplatePayloadProvider[]) : [],
});
