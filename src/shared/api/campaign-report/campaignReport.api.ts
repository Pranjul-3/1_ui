import { defineEndpoint } from "../core";
import type {
  CampaignBatchStatusResponse,
  CampaignReportRequest,
  CampaignReportResponse,
  ReportChannel,
} from "./campaignReport.types";

// Dummy responses: shared/api/mocks/campaignReport.mocks.ts.

/** POST {rcs|wa}/campaign-report (main backend, VITE_API_BASE_URL). */
export const CAMPAIGN_REPORT_ENDPOINT = defineEndpoint<
  CampaignReportResponse,
  CampaignReportRequest,
  { channel: ReportChannel }
>({
  key: "campaignReport",
  contract: {
    shape: "object",
    keys: { card_summary: "object" },
    nested: {
      card_summary: {
        shape: "object",
        keys: {
          submitted: "number",
          delivered: "number",
          read: "number",
          failed: "number",
          awaited: "number",
          url_click: "list",
          button_clicks: "list",
        },
      },
    },
  },
  method: "POST",
  path: ({ channel }) => `${channel}/campaign-report`,
});

/** GET campaign/batchStatus/{tucId}/{campaignId}: the campaign's batches. */
export const CAMPAIGN_BATCH_STATUS_ENDPOINT = defineEndpoint<
  CampaignBatchStatusResponse,
  undefined,
  { tucId: number; campaignId: string }
>({
  key: "campaignBatchStatus",
  contract: { shape: "object", keys: { batches: "list" } },
  method: "GET",
  path: ({ tucId, campaignId }) =>
    `campaign/batchStatus/${tucId}/${encodeURIComponent(campaignId)}`,
});
