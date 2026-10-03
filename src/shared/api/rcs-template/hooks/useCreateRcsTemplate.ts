import { apiEndpointKey, useApiMutation } from "../../core";
import { RCS_TEMPLATE_CREATE_ENDPOINT, RCS_TEMPLATE_LIST_ENDPOINT } from "../rcsTemplate.api";
import { logSubmission } from "./logSubmission";

/** POST templates/rcs; refreshes template lists on success. */
export const useCreateRcsTemplate = () =>
  useApiMutation(RCS_TEMPLATE_CREATE_ENDPOINT, {
    invalidate: () => [apiEndpointKey(RCS_TEMPLATE_LIST_ENDPOINT)],
    onSuccess: (response, variables) => logSubmission("POST", variables.body, response),
  });
