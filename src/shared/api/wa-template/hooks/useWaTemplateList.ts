import { keepPreviousData, skipToken, useQuery } from "@tanstack/react-query";
import { apiQueryKey, callEndpoint, type ApiError } from "../../core";
import { WA_TEMPLATE_LIST_ENDPOINT } from "../waTemplate.api";
import type {
  WaTemplateListRequest,
  WaTemplateListResponse,
} from "../waTemplate.types";

/** POST templates/get_template/wa as a query. Pass `undefined` until a WABA is chosen. */
export function useWaTemplateList(request: WaTemplateListRequest | undefined) {
  return useQuery<WaTemplateListResponse, ApiError>({
    queryKey: [...apiQueryKey(WA_TEMPLATE_LIST_ENDPOINT), request ?? null],
    queryFn: request
      ? ({ signal }) =>
          callEndpoint(WA_TEMPLATE_LIST_ENDPOINT, { body: request, signal })
      : skipToken,
    placeholderData: keepPreviousData,
  });
}
