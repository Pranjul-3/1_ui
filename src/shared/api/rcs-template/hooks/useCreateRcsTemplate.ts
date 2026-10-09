import { apiEndpointKey, useApiMutation } from "../../core";
import {
  RCS_TEMPLATE_CREATE_ENDPOINT,
  RCS_TEMPLATE_LIST_ENDPOINT,
} from "../rcsTemplate.api";

/** POST templates/rcs; refreshes template lists on success. */
export const useCreateRcsTemplate = () =>
  useApiMutation(RCS_TEMPLATE_CREATE_ENDPOINT, {
    invalidate: () => [apiEndpointKey(RCS_TEMPLATE_LIST_ENDPOINT)],
  });
