import { useMemo } from "react";
import { useNavigate, useParams } from "react-router";
import dayjs from "dayjs";
import {
  CAMPAIGN_REPORT_TEXT as T,
  MOCK_USER,
} from "@/shared/config/constants";
import { ROUTE_PATHS } from "@/shared/config/navigation";
import { CURRENT_TUC_ID } from "@/shared/config/session";
import { useCampaignDetail } from "@/shared/api/campaign";
import {
  useBatchReports,
  useCampaignBatches,
  useCampaignReport,
  type ReportCardSummary,
} from "@/shared/api/campaign-report";
import { formatDateTime } from "@/shared/lib";
import {
  campaignActionsFor,
  campaignStatusKey,
  channelOf,
} from "@/entities/campaign";
import { REPORT_REFRESH_MS, STATUS_CAN_CHANGE } from "./campaignReport.config";
import { reportChannelOf, reportRequestOf } from "./reportRequest";

/** One line of the batch table. */
export interface BatchLine {
  id: string;
  batch: string;
  status: string;
  received: number;
  submitted: number;
  delivered: number;
  read: number;
  failed: number;
  awaited: number;
}

const ids = { tucId: CURRENT_TUC_ID, userId: MOCK_USER.userId };

const totalsOf = (s: ReportCardSummary | undefined) => {
  const submitted = s?.submitted ?? 0;
  return {
    // warcs: "received" when the server sends it, else what was submitted.
    received: s?.received ?? submitted,
    submitted,
    delivered: s?.delivered ?? 0,
    read: s?.read ?? 0,
    failed: s?.failed ?? 0,
    awaited: s?.awaited ?? 0,
    buttonClicks: (s?.button_clicks ?? []).reduce((n, b) => n + b.count, 0),
    urlClicks: (s?.url_click ?? []).reduce(
      (n, u) => n + u.total_url_click_count,
      0,
    ),
    uniqueUrlClicks: (s?.url_click ?? []).reduce(
      (n, u) => n + u.unique_url_click_count,
      0,
    ),
  };
};

export type ReportTotals = ReturnType<typeof totalsOf>;

/**
 * The report of one campaign: its totals, its batches with one report each,
 * the clicked links and buttons. Re-fetched every REPORT_REFRESH_MS while the campaign is running.
 */
export function useCampaignReportPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  // The campaign itself is re-read while its status can still change by itself (running / paused), so
  // the header and the live refresh follow it (e.g. it completes while the report is open).
  const campaign = useCampaignDetail(id || null, {
    refreshEvery: (r) =>
      r && STATUS_CAN_CHANGE.includes(campaignStatusKey(r.campaign_status))
        ? REPORT_REFRESH_MS
        : false,
  });
  const row = campaign.data;
  const status = campaignStatusKey(row?.campaign_status);
  const channel = row ? channelOf(row) : null;
  const reportChannel = reportChannelOf(channel);
  // Only campaigns that sent something have a report (the same ones the list offers it for).
  const hasReport =
    !!row && campaignActionsFor(row.campaign_status).includes("report");
  const live = status === "running";
  const refresh = live ? REPORT_REFRESH_MS : false;

  const body = useMemo(
    () =>
      row && reportChannel && hasReport
        ? reportRequestOf(row, reportChannel, ids)
        : null,
    [row, reportChannel, hasReport],
  );
  const report = useCampaignReport(reportChannel, body, refresh);
  const batches = useCampaignBatches(
    CURRENT_TUC_ID,
    hasReport ? id : null,
    refresh,
  );
  const batchList = useMemo(() => batches.data?.batches ?? [], [batches.data]);
  const batchBodies = useMemo(
    () =>
      row && reportChannel
        ? batchList.map((b) =>
            reportRequestOf(row, reportChannel, ids, b.batch_id),
          )
        : [],
    [row, reportChannel, batchList],
  );
  const batchReports = useBatchReports(reportChannel, batchBodies, refresh);

  const totals = totalsOf(report.data?.card_summary);
  const batchLines: BatchLine[] = batchList.map((b, i) => {
    const t = totalsOf(batchReports[i]?.data?.card_summary);
    return {
      id: b.batch_id,
      batch: b.batch_name || b.batch_id,
      status: b.status ?? "",
      received: t.received,
      submitted: t.submitted,
      delivered: t.delivered,
      read: t.read,
      failed: t.failed,
      awaited: t.awaited,
    };
  });

  const updatedAt = report.dataUpdatedAt
    ? dayjs(report.dataUpdatedAt).format("HH:mm:ss")
    : "";
  const liveState: "on" | "idle" | "failed" =
    report.isRefetchError && report.data ? "failed" : live ? "on" : "idle";

  return {
    title: row?.title ?? "",
    status,
    channel,
    subtitle: row
      ? T.subtitle(
          row.template.template_name ?? "",
          formatDateTime(row.campaign_schedule?.schedule_time),
          batchList.length,
        )
      : "",
    campaignLoading: campaign.isLoading,
    // A failed load is not "not found": it gets its own message and Try again.
    notFound: !campaign.isLoading && !campaign.isError && !row,
    campaignFailed: campaign.isError && !row,
    retryCampaign: () => void campaign.refetch(),
    hasReport,
    loading: report.isLoading,
    loadFailed: report.isError && !report.data,
    retry: () => void report.refetch(),
    totals,
    batchLines,
    batchesLoading: batches.isLoading || batchReports.some((r) => r.isLoading),
    urls: report.data?.card_summary.url_click ?? [],
    buttons: report.data?.card_summary.button_clicks ?? [],
    liveState,
    liveText:
      liveState === "failed"
        ? T.live.failed(updatedAt)
        : liveState === "on"
          ? T.live.on(updatedAt)
          : T.live.idle,
    back: () => navigate(ROUTE_PATHS.campaign),
  };
}
