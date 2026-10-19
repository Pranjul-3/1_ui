// warcs campaign report: POST rcs/campaign-report and wa/campaign-report (same answer shape).

export interface ReportUrlClick {
  long_url_name: string;
  total_url_click_count: number;
  unique_url_click_count: number;
}

export interface ReportButtonClick {
  button_text: string;
  count: number;
}

/** Totals for what was asked (a whole campaign, or one batch via campaign_instance_id). */
export interface ReportCardSummary {
  received?: number;
  submitted: number;
  awaited: number;
  delivered: number;
  failed: number;
  read: number;
  url_click: ReportUrlClick[];
  button_clicks: ReportButtonClick[];
}

export interface CampaignReportResponse {
  card_summary: ReportCardSummary;
}

/** warcs campaignReportApi / createWaCampaignReport request (WA adds its own empty filters). */
export interface CampaignReportRequest {
  is_sa: boolean;
  is_tenant: boolean;
  tenant_id: number[];
  user_id: number;
  tuc_id: number[];
  is_on_submit_report: boolean;
  campaign_name: string[];
  /** One batch only (its batch_id); empty = the whole campaign. */
  campaign_instance_id: string[];
  source: string[];
  provider_id: string[];
  custom_parameter: string[];
  /** Report window start: the campaign's start (browser local, "YYYY-MM-DD HH:mm:ss"). */
  from: string;
  // RCS only
  sender_profile?: string[];
  // WhatsApp only
  waba_id?: string[];
  phone_number?: string[];
  template_name?: string[];
  template_category?: string[];
  pricing_category?: string[];
  pricing_type?: string[];
  country_name?: string[];
  api_key?: string[];
}

export type ReportChannel = "rcs" | "wa";

/** GET campaign/batchStatus/{tucId}/{campaignId} (main backend). */
export interface CampaignBatchStatus {
  batch_id: string;
  batch_name?: string;
  status?: string;
  start_time?: string;
}

export interface CampaignBatchStatusResponse {
  batches: CampaignBatchStatus[];
}
