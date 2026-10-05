import { CAMPAIGN_CHANNEL_LABELS, CAMPAIGN_LIST_TEXT as T } from "@/shared/config/constants";
import type { CampaignDetail } from "@/shared/api/campaign";
import { Chip, ROW_ACTION_PRESETS, RowActions, type TableColumn } from "@/shared/ui/reusablecomponent";
import { isCampaignEditable } from "@/entities/campaign";
import styles from "./CampaignPage.module.scss";

export interface CampaignColumnActions {
  onEdit: (row: CampaignDetail) => void;
  onClone: (row: CampaignDetail) => void;
  onDelete: (row: CampaignDetail) => void;
}

const channelOf = (row: CampaignDetail) => {
  const named = (row.template.channel ?? "").toLowerCase();
  if (named === "whatsapp" || named === "rcs") return CAMPAIGN_CHANNEL_LABELS[named];
  return row.sender.waba_id ? CAMPAIGN_CHANNEL_LABELS.whatsapp : row.sender.sender_profile ? CAMPAIGN_CHANNEL_LABELS.rcs : T.noValue;
};

const recipientsOf = (row: CampaignDetail) => row.processing_files?.[0]?.file_details.reduce((n, f) => n + f.validCount, 0);

const scheduleOf = (row: CampaignDetail) => {
  const s = row.campaign_schedule;
  if (!s) return T.noValue;
  if (s.start_immediately) return T.startNow;
  return s.schedule_time ? new Date(s.schedule_time).toLocaleString() : T.noValue;
};

const statusOf = (row: CampaignDetail) => row.campaign_status ?? "";

/** Table view of GET campaigns/{tucId}/All (client-side search, sort and filters). */
export const campaignColumns = (actions: CampaignColumnActions): TableColumn<CampaignDetail>[] => [
  {
    id: "title",
    header: T.columns.title,
    filterType: "name",
    filterConfig: { filterMode: "text", placeholder: T.filterPlaceholders.title },
    cell: ({ row }) => (
      <span className={styles.title}>
        <strong>{row.title}</strong>
        <small>{row.campaign_id}</small>
      </span>
    ),
  },
  {
    id: "channel",
    header: T.columns.channel,
    accessorFn: channelOf,
    filterType: "name",
    filterConfig: { filterMode: "dropdown", placeholder: T.filterPlaceholders.channel },
  },
  {
    id: "status",
    header: T.columns.status,
    accessorFn: statusOf,
    filterType: "name",
    filterConfig: { filterMode: "dropdown", isMultiSelect: true, placeholder: T.filterPlaceholders.status },
    cell: ({ row }) => (statusOf(row) ? <Chip label={statusOf(row)} size="sm" /> : T.noValue),
  },
  {
    id: "template",
    header: T.columns.template,
    accessorFn: (row) => row.template.template_name || T.noValue,
  },
  {
    id: "recipients",
    header: T.columns.recipients,
    accessorFn: (row) => recipientsOf(row) ?? -1,
    align: "right",
    cell: ({ row }) => recipientsOf(row)?.toLocaleString() ?? T.noValue,
  },
  {
    id: "schedule",
    header: T.columns.schedule,
    accessorFn: (row) => (row.campaign_schedule?.start_immediately ? "" : row.campaign_schedule?.schedule_time ?? ""),
    cell: ({ row }) => scheduleOf(row),
  },
  {
    id: "updated_on",
    header: T.columns.updatedOn,
    cell: ({ value }) => (value ? new Date(String(value)).toLocaleString() : T.noValue),
  },
  {
    id: "actions",
    header: T.columns.actions,
    sortable: false,
    exportable: false,
    width: 90,
    align: "center",
    // warcs: edit / delete only while the campaign is not started; clone always.
    cell: ({ row }) => (
      <RowActions
        record={row}
        actions={[
          ...(isCampaignEditable(row.campaign_status) ? [{ ...ROW_ACTION_PRESETS.edit, onSelect: actions.onEdit }] : []),
          { ...ROW_ACTION_PRESETS.clone, onSelect: actions.onClone },
          ...(isCampaignEditable(row.campaign_status) ? [{ ...ROW_ACTION_PRESETS.delete, onSelect: actions.onDelete }] : []),
        ]}
      />
    ),
  },
];
