import { CAMPAIGN_LIST_TEXT as T } from "@/shared/config/constants";
import type { CampaignDetail } from "@/shared/api/campaign";
import { formatDateTime } from "@/shared/lib";
import { campaignStatusKey, type CampaignStatusKey } from "@/entities/campaign";

// Read-only facts about a listed campaign (GET campaigns/{tucId}/All), worked out from the row.

import type { ChannelKey } from "@/entities/channel";

export type { ChannelKey };

export function channelOf(row: CampaignDetail): ChannelKey | null {
  const named = (row.template.channel ?? "").toLowerCase();
  if (named === "whatsapp" || named === "rcs") return named;
  if (row.sender.waba_id) return "whatsapp";
  if (row.sender.sender_profile) return "rcs";
  return null;
}

/** Valid recipients: phonebook contacts, else the processed files' valid count. */
export function recipientsOf(row: CampaignDetail): number | null {
  if (row.recipients.phonebook_group_count)
    return row.recipients.phonebook_group_count;
  const files = row.processing_files?.[0]?.file_details;
  return files?.length ? files.reduce((n, f) => n + f.validCount, 0) : null;
}

/** When it starts / started, worded for its status ("Planned for …", "Running since …", …). */
export function whenOf(row: CampaignDetail): string {
  const s = row.campaign_schedule;
  const status = campaignStatusKey(row.campaign_status);
  const when = s?.schedule_time ? formatDateTime(s.schedule_time) : "";
  const W = T.when;
  switch (status) {
    case "created":
    case "draft":
    case "tested":
    case "pending":
    case "rejected":
      return s?.start_immediately ? W.onLaunch : when ? W.planned(when) : "";
    case "scheduled":
      return when
        ? W.starts(when)
        : s?.start_immediately
          ? W.startsOnLaunch
          : "";
    case "running":
      return when ? W.runningSince(when) : "";
    case "paused":
    case "stopped":
      return when ? W.started(when) : "";
    case "completed":
      return when ? W.ran(when) : "";
    case "cancelled":
    case "failed":
      return when ? W.wasPlanned(when) : "";
    default:
      return "";
  }
}

/** File names (warcs mapper: uploaded files, else the processed files), no duplicates. */
export function filesOf(row: CampaignDetail): string[] {
  const uploaded = (row.recipients.uploaded_files ?? []).map((f) => f.name);
  const processed = (row.processing_files?.[0]?.file_details ?? []).map(
    (f) => f.fileName,
  );
  return [...new Set(uploaded.length ? uploaded : processed)].filter(Boolean);
}

/** One line of the details: label, value, and whether it is an alert (shown in red). */
export type DetailLine = [label: string, value: string, alert?: boolean];

/** What warcs mapper.ts shows for a campaign (empty values are left out by the UI). */
export function detailsOf(row: CampaignDetail): DetailLine[] {
  const D = T.details;
  const channel = channelOf(row);
  const recipients = recipientsOf(row);
  return [
    [D.channel, channel ? T.channels[channel] : ""],
    [D.template, row.template.template_name ?? ""],
    [D.recipients, recipients !== null ? recipients.toLocaleString() : ""],
    [D.groups, (row.recipients.phonebook_group_names ?? []).join(", ")],
    [D.when, whenOf(row)],
    [D.createdOn, formatDateTime(row.created_on)],
    [D.updatedOn, formatDateTime(row.updated_on)],
    [D.createdBy, D.createdByTuc(row.tuc_id)],
    [D.id, row.campaign_id],
    // warcs failure_reason, for any status that has one: the line is shown in red.
    [D.reason, (row.failure_reason ?? "").trim(), true],
  ];
}

export interface CampaignRowView {
  row: CampaignDetail;
  id: string;
  title: string;
  status: CampaignStatusKey;
  channel: ChannelKey | null;
  template: string;
  recipients: number | null;
  /** The start, worded for the status (the one fact under the name). */
  when: string;
  /** Why it stopped / failed / was cancelled (warcs failure_reason), whatever the status; "" when none. */
  reason: string;
}

export function toRowView(row: CampaignDetail): CampaignRowView {
  return {
    row,
    id: row.campaign_id,
    title: row.title,
    status: campaignStatusKey(row.campaign_status),
    channel: channelOf(row),
    template: row.template.template_name ?? "",
    recipients: recipientsOf(row),
    when: whenOf(row),
    reason: (row.failure_reason ?? "").trim(),
  };
}
