import { useMutation, useQueries, useQueryClient } from "@tanstack/react-query";
import {
  apiEndpointKey,
  apiQueryKey,
  callEndpoint,
  skipToken,
  useApiQuery,
  type ApiError,
} from "../core";
import {
  CAMPAIGN_BY_ID_ENDPOINT,
  CAMPAIGN_CLONE_ENDPOINT,
  CAMPAIGN_DELETE_ENDPOINT,
  CAMPAIGN_FILE_PRIMARY_ENDPOINT,
  CAMPAIGN_FILE_REMOVE_ENDPOINT,
  CAMPAIGN_FILE_UPLOAD_ENDPOINT,
  CAMPAIGN_LIST_ENDPOINT,
  CAMPAIGN_MEDIA_UPLOAD_ENDPOINT,
  CAMPAIGN_NAME_CHECK_ENDPOINT,
  CAMPAIGN_RCS_TEMPLATES_ENDPOINT,
  CAMPAIGN_SCHEDULE_ENDPOINT,
  CAMPAIGN_TEST_ENDPOINT,
  CAMPAIGN_PAUSE_ENDPOINT,
  CAMPAIGN_RESUME_ENDPOINT,
  CAMPAIGN_CANCEL_ENDPOINT,
  CAMPAIGN_RESCHEDULE_ENDPOINT,
  CAMPAIGN_STOP_ENDPOINT,
  CAMPAIGN_UPDATE_ENDPOINT,
  CAMPAIGN_WA_TEMPLATES_ENDPOINT,
  PHONEBOOK_GROUP_COUNT_ENDPOINT,
  PHONEBOOK_GROUPS_ENDPOINT,
} from "./campaign.api";
import type {
  CampaignDetail,
  CampaignActionParams,
  CampaignCloneParams,
  CampaignDeleteRequest,
  CampaignFileParams,
  CampaignFileRef,
  CampaignFileType,
  CampaignFileUploadResponse,
  CampaignMediaUploadBody,
  CampaignMediaUploadResponse,
  CampaignMessageResponse,
  CampaignNameCheckRequest,
  CampaignNameCheckResponse,
  CampaignUpdateRequest,
  CampaignTestPayload,
} from "./campaign.types";

export const CAMPAIGN_STATUS_ALL = "All";

/** `refreshEvery`: re-fetch every n ms while it returns a number for the current list (false = stop). */
export const useCampaignList = (
  tucId: number,
  options: {
    refreshEvery?: (rows: CampaignDetail[] | undefined) => number | false;
  } = {},
) =>
  useApiQuery(
    CAMPAIGN_LIST_ENDPOINT,
    { tucId, status: CAMPAIGN_STATUS_ALL },
    {
      refetchInterval: options.refreshEvery
        ? (query) => options.refreshEvery?.(query.state.data) ?? false
        : undefined,
    },
  );

/** `refreshEvery`: re-fetch every n ms while it returns a number for the loaded campaign (false = stop). */
export const useCampaignDetail = (
  id: string | null,
  options: {
    refreshEvery?: (row: CampaignDetail | undefined) => number | false;
  } = {},
) =>
  useApiQuery(CAMPAIGN_BY_ID_ENDPOINT, id ? { id } : skipToken, {
    staleTime: 0,
    refetchInterval: options.refreshEvery
      ? (query) => options.refreshEvery?.(query.state.data) ?? false
      : undefined,
  });

export const useWaCampaignTemplates = (
  wabaId: string | null,
  channelId: number | undefined,
) =>
  useApiQuery(
    CAMPAIGN_WA_TEMPLATES_ENDPOINT,
    wabaId && channelId ? { wabaId, channelId } : skipToken,
  );

export const useRcsCampaignTemplates = (
  tucId: number,
  profile: string | null,
  messageType: string | undefined,
) =>
  useApiQuery(
    CAMPAIGN_RCS_TEMPLATES_ENDPOINT,
    profile && messageType ? { tucId, profile, messageType } : skipToken,
  );

/** Refreshes the campaign list after a change. */
function useRefreshList() {
  const client = useQueryClient();
  return () =>
    void client.invalidateQueries({
      queryKey: apiEndpointKey(CAMPAIGN_LIST_ENDPOINT),
    });
}

/** A free name creates the campaign ("Created") on the backend, so the list is refreshed too. */
export function useCheckCampaignName() {
  const refresh = useRefreshList();
  return useMutation<
    CampaignNameCheckResponse,
    ApiError,
    CampaignNameCheckRequest
  >({
    mutationFn: (body) => callEndpoint(CAMPAIGN_NAME_CHECK_ENDPOINT, { body }),
    onSuccess: (response) => {
      if (!response.already_exists) refresh();
    },
  });
}

/** PUT campaigns/{id}: saves the whole campaign (Launch then calls the schedule endpoint). */
export function useSaveCampaign() {
  const refresh = useRefreshList();
  return useMutation<CampaignMessageResponse, ApiError, CampaignUpdateRequest>({
    mutationFn: (request) =>
      callEndpoint(CAMPAIGN_UPDATE_ENDPOINT, {
        params: { id: request.campaign_id },
        body: request,
      }),
    onSuccess: refresh,
  });
}

export function useScheduleCampaign() {
  const refresh = useRefreshList();
  return useMutation<CampaignMessageResponse, ApiError, CampaignActionParams>({
    mutationFn: (params) =>
      callEndpoint(CAMPAIGN_SCHEDULE_ENDPOINT, { params }),
    onSuccess: refresh,
  });
}

/** Test campaign: POST campaign/test/{tucId}/{campaignId} (after saving the campaign with its test settings). */
export function useSendTestCampaign() {
  return useMutation<
    CampaignMessageResponse,
    ApiError,
    CampaignActionParams & { body: CampaignTestPayload }
  >({
    mutationFn: ({ body, ...params }) =>
      callEndpoint(CAMPAIGN_TEST_ENDPOINT, { params, body }),
  });
}

/** List actions that only change the status: pause, resume, cancel, stop (refreshes the list). */
export type CampaignStatusAction = "pause" | "resume" | "cancel" | "stop";
const STATUS_ACTION_ENDPOINTS = {
  pause: CAMPAIGN_PAUSE_ENDPOINT,
  resume: CAMPAIGN_RESUME_ENDPOINT,
  cancel: CAMPAIGN_CANCEL_ENDPOINT,
} as const;

export function useCampaignStatusAction() {
  const refresh = useRefreshList();
  return useMutation<
    CampaignMessageResponse,
    ApiError,
    CampaignActionParams & { action: CampaignStatusAction; updateBy: string }
  >({
    mutationFn: ({ action, updateBy, ...params }) =>
      action === "stop"
        ? callEndpoint(CAMPAIGN_STOP_ENDPOINT, {
            params: { ...params, updateBy },
          })
        : callEndpoint(STATUS_ACTION_ENDPOINTS[action], { params }),
    // Also after a refusal (e.g. "already completed"): the list then shows the status the server has.
    onSettled: refresh,
  });
}

/** Reschedule: the final call of the editor in reschedule mode (instead of schedule). */
export function useRescheduleCampaign() {
  const refresh = useRefreshList();
  return useMutation<CampaignMessageResponse, ApiError, CampaignActionParams>({
    mutationFn: (params) =>
      callEndpoint(CAMPAIGN_RESCHEDULE_ENDPOINT, { params }),
    onSuccess: refresh,
  });
}

export function useDeleteCampaign() {
  const refresh = useRefreshList();
  return useMutation<CampaignMessageResponse, ApiError, CampaignDeleteRequest>({
    mutationFn: (body) => callEndpoint(CAMPAIGN_DELETE_ENDPOINT, { body }),
    onSuccess: refresh,
  });
}

export function useCloneCampaign() {
  const refresh = useRefreshList();
  return useMutation<CampaignMessageResponse, ApiError, CampaignCloneParams>({
    mutationFn: (params) => callEndpoint(CAMPAIGN_CLONE_ENDPOINT, { params }),
    onSuccess: refresh,
  });
}

/* ---------- files ---------- */

export const useUploadCampaignFile = () =>
  useMutation<
    CampaignFileUploadResponse,
    ApiError,
    { params: CampaignFileParams; file: File }
  >({
    mutationFn: ({ params, file }) =>
      callEndpoint(CAMPAIGN_FILE_UPLOAD_ENDPOINT, {
        params,
        body: file,
        headers: { "Content-Type": "application/octet-stream" },
      }),
  });

export const useSetPrimaryCampaignFile = () =>
  useMutation<CampaignMessageResponse, ApiError, CampaignFileRef>({
    mutationFn: (params) =>
      callEndpoint(CAMPAIGN_FILE_PRIMARY_ENDPOINT, { params }),
  });

export const useRemoveCampaignFile = () =>
  useMutation<
    CampaignMessageResponse,
    ApiError,
    CampaignFileRef & { fileType: CampaignFileType }
  >({
    mutationFn: (params) =>
      callEndpoint(CAMPAIGN_FILE_REMOVE_ENDPOINT, { params }),
  });

/* ---------- phonebook ---------- */

export const usePhonebookGroups = (tucId: number, enabled: boolean) =>
  useApiQuery(PHONEBOOK_GROUPS_ENDPOINT, enabled ? { tucId } : skipToken);

/** Total contacts of the chosen groups (one GET getCount/{id} per group, like warcs). */
export function usePhonebookCount(groupIds: number[]) {
  const results = useQueries({
    queries: groupIds.map((groupId) => ({
      queryKey: apiQueryKey(PHONEBOOK_GROUP_COUNT_ENDPOINT, { groupId }),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        callEndpoint(PHONEBOOK_GROUP_COUNT_ENDPOINT, {
          params: { groupId },
          signal,
        }),
    })),
  });
  return {
    count: results.reduce((sum, r) => sum + (r.data?.count ?? 0), 0),
    isLoading: results.some((r) => r.isLoading),
  };
}

/** Media for a variable: the returned URL becomes the variable's value. */
export const useUploadCampaignMedia = () =>
  useMutation<CampaignMediaUploadResponse, ApiError, CampaignMediaUploadBody>({
    mutationFn: (body) =>
      callEndpoint(CAMPAIGN_MEDIA_UPLOAD_ENDPOINT, { body }),
  });
