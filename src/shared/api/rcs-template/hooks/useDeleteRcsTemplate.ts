import { apiEndpointKey, useApiMutation } from "../../core";
import {
  RCS_TEMPLATE_DELETE_ENDPOINT,
  RCS_TEMPLATE_LIST_ENDPOINT,
} from "../rcsTemplate.api";

/** DELETE templates/rcs with `{ id, update_by }`. */
export const useDeleteRcsTemplate = () =>
  useApiMutation(RCS_TEMPLATE_DELETE_ENDPOINT, {
    invalidate: () => [apiEndpointKey(RCS_TEMPLATE_LIST_ENDPOINT)],
  });
