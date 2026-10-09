import { apiEndpointKey, useApiMutation } from "../../core";
import {
  RCS_TEMPLATE_BY_ID_ENDPOINT,
  RCS_TEMPLATE_LIST_ENDPOINT,
  RCS_TEMPLATE_UPDATE_ENDPOINT,
} from "../rcsTemplate.api";

/** PUT templates/rcs; refreshes lists and the edited template. */
export const useUpdateRcsTemplate = () =>
  useApiMutation(RCS_TEMPLATE_UPDATE_ENDPOINT, {
    invalidate: () => [
      apiEndpointKey(RCS_TEMPLATE_LIST_ENDPOINT),
      apiEndpointKey(RCS_TEMPLATE_BY_ID_ENDPOINT),
    ],
  });
