import { apiEndpointKey, useApiMutation } from "../../core";
import {
  WA_TEMPLATE_DELETE_ENDPOINT,
  WA_TEMPLATE_LIST_ENDPOINT,
} from "../waTemplate.api";

/** DELETE templates/wa with `{ id, update_by }`. */
export const useDeleteWaTemplate = () =>
  useApiMutation(WA_TEMPLATE_DELETE_ENDPOINT, {
    invalidate: () => [apiEndpointKey(WA_TEMPLATE_LIST_ENDPOINT)],
  });
