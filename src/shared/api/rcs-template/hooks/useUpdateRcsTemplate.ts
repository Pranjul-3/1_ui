import { apiEndpointKey, useApiMutation } from "../../core";
import { RCS_TEMPLATE_BY_ID_ENDPOINT, RCS_TEMPLATE_LIST_ENDPOINT, RCS_TEMPLATE_UPDATE_ENDPOINT } from "../rcsTemplate.api";
import { logSubmission } from "./logSubmission";

/** PUT templates/rcs; refreshes lists and the edited template. */
export const useUpdateRcsTemplate = () =>
  useApiMutation(RCS_TEMPLATE_UPDATE_ENDPOINT, {
    invalidate: () => [apiEndpointKey(RCS_TEMPLATE_LIST_ENDPOINT), apiEndpointKey(RCS_TEMPLATE_BY_ID_ENDPOINT)],
    onSuccess: (response, variables) => logSubmission("PUT", variables.body, response),
  });
