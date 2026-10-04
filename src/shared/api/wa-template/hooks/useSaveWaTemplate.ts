import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiEndpointKey, callEndpoint, type ApiError } from "../../core";
import {
  WA_TEMPLATE_BY_ID_ENDPOINT,
  WA_TEMPLATE_CREATE_ENDPOINT,
  WA_TEMPLATE_LIST_ENDPOINT,
  WA_TEMPLATE_RECREATE_ENDPOINT,
  WA_TEMPLATE_UPDATE_ENDPOINT,
} from "../waTemplate.api";
import type { WaCreateRequest, WaSaveResponse, WaUpdateBody } from "../waTemplate.types";
import { logWaSubmission } from "./logWaSubmission";

/** POST templates/wa; refreshes the list. */
export function useCreateWaTemplate() {
  const client = useQueryClient();
  return useMutation<WaSaveResponse, ApiError, WaCreateRequest>({
    mutationFn: (body) => callEndpoint(WA_TEMPLATE_CREATE_ENDPOINT, { body }),
    onSuccess: (response, body) => {
      logWaSubmission("POST", body, response);
      void client.invalidateQueries({ queryKey: apiEndpointKey(WA_TEMPLATE_LIST_ENDPOINT) });
    },
  });
}

/** PUT templates/wa when the template is on Meta, else POST templates/recreate/wa (warcs isRecreateFlow). */
export function useUpdateWaTemplate() {
  const client = useQueryClient();
  return useMutation<WaSaveResponse, ApiError, WaUpdateBody>({
    mutationFn: ({ request, recreate }) =>
      callEndpoint(recreate ? WA_TEMPLATE_RECREATE_ENDPOINT : WA_TEMPLATE_UPDATE_ENDPOINT, { body: request }),
    onSuccess: (response, { request, recreate }) => {
      logWaSubmission(recreate ? "POST recreate" : "PUT", request, response);
      void client.invalidateQueries({ queryKey: apiEndpointKey(WA_TEMPLATE_LIST_ENDPOINT) });
      void client.invalidateQueries({ queryKey: apiEndpointKey(WA_TEMPLATE_BY_ID_ENDPOINT) });
    },
  });
}
