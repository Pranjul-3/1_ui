import { useApiQuery } from "../core";
import { TEMPLATE_PAYLOAD_PROVIDERS_ENDPOINT } from "./templatePayloadProviders.endpoint";

export const useTemplatePayloadProviders = () =>
  useApiQuery(TEMPLATE_PAYLOAD_PROVIDERS_ENDPOINT, undefined, {
    staleTime: Infinity,
  });

/** Payload key for a provider id (lower-case, as warcs sends it). */
export const usePayloadKeyForProvider = (
  providerId: number | undefined,
): string | undefined => {
  const provider = useTemplatePayloadProviders().data?.find(
    (p) => p.id === providerId,
  );
  const key = provider?.template_payload_type.trim().toLowerCase();
  return key || undefined;
};
