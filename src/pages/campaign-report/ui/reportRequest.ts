import dayjs from "dayjs";
import type { CampaignDetail } from "@/shared/api/campaign";
import type {
  CampaignReportRequest,
  ReportChannel,
} from "@/shared/api/campaign-report";
import type { ChannelKey } from "@/entities/channel";

// warcs CampaignReportPage / BatchTable request: everything open, narrowed to this campaign by name.

export const reportChannelOf = (
  channel: ChannelKey | null,
): ReportChannel | null =>
  channel === "whatsapp" ? "wa" : channel === "rcs" ? "rcs" : null;

export function reportRequestOf(
  row: CampaignDetail,
  channel: ReportChannel,
  ids: { tucId: number; userId: number },
  batchId?: string,
): CampaignReportRequest {
  const start = row.campaign_schedule?.schedule_time || row.created_on;
  const base: CampaignReportRequest = {
    is_sa: false,
    is_tenant: false,
    tenant_id: [0],
    user_id: ids.userId,
    tuc_id: [ids.tucId],
    is_on_submit_report: false,
    campaign_name: [row.title],
    campaign_instance_id: batchId ? [batchId] : [],
    source: ["all"],
    provider_id: [],
    custom_parameter: [],
    from: dayjs(start).format("YYYY-MM-DD HH:mm:ss"),
  };
  return channel === "wa"
    ? {
        ...base,
        waba_id: [],
        phone_number: [],
        template_name: [],
        template_category: [],
        pricing_category: [],
        pricing_type: [],
        country_name: [],
        api_key: [],
      }
    : { ...base, sender_profile: [] };
}
