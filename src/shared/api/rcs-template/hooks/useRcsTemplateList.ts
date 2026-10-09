import { keepPreviousData, skipToken, useQuery } from "@tanstack/react-query";
import { apiQueryKey, callEndpoint, type ApiError } from "../../core";
import { RCS_TEMPLATE_LIST_ENDPOINT } from "../rcsTemplate.api";
import type {
  RcsTemplateListRequest,
  RcsTemplateListResponse,
} from "../rcsTemplate.types";

/**
 * POST templates/get_template/rcs as a query (the filters travel in the body).
 * Pass `undefined` until sender profile + message type are chosen.
 */
export function useRcsTemplateList(
  request: RcsTemplateListRequest | undefined,
) {
  return useQuery<RcsTemplateListResponse, ApiError>({
    queryKey: [...apiQueryKey(RCS_TEMPLATE_LIST_ENDPOINT), request ?? null],
    queryFn: request
      ? ({ signal }) =>
          callEndpoint(RCS_TEMPLATE_LIST_ENDPOINT, { body: request, signal })
      : skipToken,
    // Keep the current page visible while the next one loads.
    placeholderData: keepPreviousData,
  });
}
