import { useQueries, useQuery } from "@tanstack/react-query";
import {
  apiQueryKey,
  callEndpoint,
  skipToken,
  useApiQuery,
  type ApiError,
} from "../core";
import {
  CAMPAIGN_BATCH_STATUS_ENDPOINT,
  CAMPAIGN_REPORT_ENDPOINT,
} from "./campaignReport.api";
import type {
  CampaignReportRequest,
  CampaignReportResponse,
  ReportChannel,
} from "./campaignReport.types";

type Refresh = number | false;

const reportQuery = (
  channel: ReportChannel,
  body: CampaignReportRequest,
  refreshEvery: Refresh,
) => ({
  queryKey: apiQueryKey(
    CAMPAIGN_REPORT_ENDPOINT,
    { channel },
    {
      instance: body.campaign_instance_id.join(","),
      name: body.campaign_name.join(","),
    },
  ),
  queryFn: ({ signal }: { signal: AbortSignal }) =>
    callEndpoint(CAMPAIGN_REPORT_ENDPOINT, {
      params: { channel },
      body,
      signal,
    }),
  refetchInterval: refreshEvery,
});

/** The whole campaign's report (POST, but read like a query; refreshed while it runs). */
export const useCampaignReport = (
  channel: ReportChannel | null,
  body: CampaignReportRequest | null,
  refreshEvery: Refresh = false,
) =>
  useQuery<CampaignReportResponse, ApiError>(
    channel && body
      ? reportQuery(channel, body, refreshEvery)
      : {
          queryKey: apiQueryKey(CAMPAIGN_REPORT_ENDPOINT),
          queryFn: skipToken,
        },
  );

/** One report per batch (warcs BatchTable: same call, campaign_instance_id = the batch). */
export const useBatchReports = (
  channel: ReportChannel | null,
  bodies: CampaignReportRequest[],
  refreshEvery: Refresh = false,
) =>
  useQueries({
    queries: channel
      ? bodies.map((body) => reportQuery(channel, body, refreshEvery))
      : [],
  });

export const useCampaignBatches = (
  tucId: number,
  campaignId: string | null,
  refreshEvery: Refresh = false,
) =>
  useApiQuery(
    CAMPAIGN_BATCH_STATUS_ENDPOINT,
    campaignId ? { tucId, campaignId } : skipToken,
    { refetchInterval: refreshEvery },
  );
