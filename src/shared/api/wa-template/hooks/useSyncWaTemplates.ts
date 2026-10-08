import { apiEndpointKey, useApiMutation } from "../../core";
import {
  WA_TEMPLATE_LIST_ENDPOINT,
  WA_TEMPLATE_SYNC_ENDPOINT,
} from "../waTemplate.api";

/** Sync with Meta for one WABA, then reload the template list (only the list: nothing else changes). */
export const useSyncWaTemplates = () =>
  useApiMutation(WA_TEMPLATE_SYNC_ENDPOINT, {
    invalidate: () => [apiEndpointKey(WA_TEMPLATE_LIST_ENDPOINT)],
  });
