import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiEndpointKey, callEndpoint, type ApiError } from "../../core";
import {
  WA_TEMPLATE_BY_ID_ENDPOINT,
  WA_TEMPLATE_CREATE_ENDPOINT,
  WA_TEMPLATE_LIST_ENDPOINT,
  WA_TEMPLATE_RECREATE_ENDPOINT,
  WA_TEMPLATE_UPDATE_ENDPOINT,
} from "../waTemplate.api";
import type {
  WaCreateRequest,
  WaSaveResponse,
  WaUpdateRequest,
} from "../waTemplate.types";
import { logWaSubmission } from "./logWaSubmission";

/** POST templates/wa; refreshes the list. */
export function useCreateWaTemplate() {
  const client = useQueryClient();
  return useMutation<WaSaveResponse, ApiError, WaCreateRequest>({
    mutationFn: (body) => callEndpoint(WA_TEMPLATE_CREATE_ENDPOINT, { body }),
    onSuccess: (response, body) => {
      logWaSubmission("POST", body, response);
      void client.invalidateQueries({
        queryKey: apiEndpointKey(WA_TEMPLATE_LIST_ENDPOINT),
      });
    },
  });
}

export interface WaUpdateVariables {
  body: WaUpdateRequest;
  /** No Meta id yet: POST templates/recreate/wa instead of PUT templates/wa (warcs). */
  recreate: boolean;
}

/** PUT templates/wa, or POST templates/recreate/wa; refreshes the list and the template. */
export function useUpdateWaTemplate() {
  const client = useQueryClient();
  return useMutation<WaSaveResponse, ApiError, WaUpdateVariables>({
    mutationFn: ({ body, recreate }) =>
      callEndpoint(
        recreate ? WA_TEMPLATE_RECREATE_ENDPOINT : WA_TEMPLATE_UPDATE_ENDPOINT,
        { body },
      ),
    onSuccess: (response, { body, recreate }) => {
      logWaSubmission(recreate ? "POST recreate" : "PUT", body, response);
      void client.invalidateQueries({
        queryKey: apiEndpointKey(WA_TEMPLATE_LIST_ENDPOINT),
      });
      void client.invalidateQueries({
        queryKey: apiEndpointKey(WA_TEMPLATE_BY_ID_ENDPOINT),
      });
    },
  });
}
