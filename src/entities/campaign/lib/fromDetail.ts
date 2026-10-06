import type {
  CampaignChannelKey,
  CampaignDetail,
  CampaignInputMethod,
  CampaignHeaderMapping,
  CampaignVariable,
  CampaignVariableSlot,
} from "@/shared/api/campaign";
import {
  createInitialCampaignDraft,
  DEFAULT_COUNTRY_CODE,
  DEFAULT_COUNTRY_ISO,
  type CampaignDraftFile,
  type CampaignDraftState,
  type CampaignDraftVariable,
  type CampaignEditorMode,
} from "@/shared/slices";
import { countryList, toLocalDateTime } from "@/shared/ui/reusablecomponent";
import { batchingFromPayload } from "./batches";
import { repeatFromPayload } from "./repeat";
import { settingsFromPayload } from "./settings";

/** "+91" → "IN" (the default country wins when several share the code). */
function isoOf(code: string): string {
  const digits = code.replace(/^\+/, "");
  const matches = countryList().filter((c) => c.code === digits);
  return (
    (matches.find((c) => c.iso === DEFAULT_COUNTRY_ISO) ?? matches[0])?.iso ??
    DEFAULT_COUNTRY_ISO
  );
}

// GET campaigns/{id} → the same Redux shape the editor writes, so edit / clone just prefill it.

function channelOf(detail: CampaignDetail): CampaignChannelKey {
  const named = (detail.template.channel ?? "").toLowerCase();
  if (named === "whatsapp" || named === "rcs") return named;
  return detail.sender.waba_id ? "whatsapp" : "rcs";
}

/** Columns by index; gaps (columns this file never mapped) stay "". */
function columnsOf(mapping: CampaignHeaderMapping | undefined): string[] {
  const columns: string[] = [];
  mapping?.columns.forEach((c) => {
    columns[c.index] = c.column_name;
  });
  return Array.from(columns, (c) => c ?? "");
}

function filesOf(detail: CampaignDetail): CampaignDraftFile[] {
  const uploaded = detail.recipients.uploaded_files ?? [];
  const mappings = detail.recipients.header_mapping ?? [];
  const primaryMapping = mappings.find((m) => m.is_primary);
  const primaryWidth = primaryMapping?.columns.length ?? 0;

  return uploaded.map((file, i) => {
    const mapping = mappings.find((m) => m.file_name === file.name);
    const isPrimary = file.is_primary ?? mapping?.is_primary ?? i === 0;
    const sourceByPrimary = Array.from(
      { length: primaryWidth },
      () => null as number | null,
    );
    if (!isPrimary)
      mapping?.columns.forEach(
        (c) => (sourceByPrimary[c.primary_file_index] = c.index),
      );
    return {
      id: file.id || `${file.name}-${i}`,
      name: file.name,
      size: file.file_size,
      type: file.file_type,
      status: "ready",
      isPrimary,
      totalLines: file.total_lines ?? 0,
      columns: columnsOf(mapping),
      recipientColumn: mapping?.recipient_column_number ?? null,
      mapping: isPrimary ? [] : sourceByPrimary,
      // A saved campaign was already confirmed; the preview rows are not part of GET campaigns/{id}.
      preview: [],
      columnConfirmed: true,
      mappingConfirmed: true,
    };
  });
}

function slotOf({
  value: _value,
  ...slot
}: CampaignVariable): CampaignVariableSlot {
  return slot;
}

function variableOf(variable: CampaignVariable): CampaignDraftVariable {
  const v = variable.value;
  if (v?.type === "static")
    return { mode: "static", column: null, value: v.variable_value };
  if (v?.type === "dynamic")
    return {
      mode: "column",
      column: v.primary_file_index >= 0 ? v.primary_file_index : null,
      value: "",
    };
  return { mode: "column", column: null, value: "" };
}

function methodOf(detail: CampaignDetail): CampaignInputMethod {
  const m = detail.recipients.input_method;
  return m === "copypaste" || m === "phonebook" ? m : "upload";
}

/** Copy Paste: the numbers back from the generated file are not in the GET response, so the box starts empty. */
export function draftFromDetail(
  detail: CampaignDetail,
  mode: CampaignEditorMode,
): CampaignDraftState {
  const base = createInitialCampaignDraft(mode);
  const variables = detail.template.variables ?? [];
  const schedule = detail.campaign_schedule;
  const scheduledAt = schedule?.schedule_time
    ? new Date(schedule.schedule_time)
    : null;
  const counts = detail.processing_files?.[0]?.file_details;

  return {
    ...base,
    campaignId: detail.campaign_id,
    title: detail.title,
    // A saved campaign already owns its name.
    checkedTitle: detail.title.trim(),
    channel: channelOf(detail),
    sender: {
      wabaId: detail.sender.waba_id ?? null,
      phoneNumbers: detail.sender.phone_numbers ?? [],
      profileName: detail.sender.sender_profile ?? null,
      messageTypeId: detail.sender.message_type_id
        ? Number(detail.sender.message_type_id)
        : detail.sender.message_type
          ? Number(detail.sender.message_type)
          : null,
    },
    template: {
      id: detail.template.template_id || null,
      name: detail.template.template_name ?? "",
      slots: variables.map(slotOf),
    },
    variables: variables.map(variableOf),
    method: methodOf(detail),
    phonebook: {
      groupIds: detail.recipients.phonebook_group ?? [],
      groupNames: detail.recipients.phonebook_group_names ?? [],
      count: detail.recipients.phonebook_group_count ?? 0,
    },
    files: methodOf(detail) === "phonebook" ? [] : filesOf(detail),
    excludeNumbers: !!detail.recipients.exclude_numbers,
    excludeFiles: (detail.recipients.exclude_numbers_files ?? []).map(
      (f, i) => ({
        id: f.id || `exclude-${f.name}-${i}`,
        name: f.name,
        size: f.file_size,
        type: f.file_type,
        status: "ready" as const,
        isPrimary: false,
        totalLines: f.total_lines ?? 0,
        columns: [],
        recipientColumn: null,
        mapping: [],
        preview: [],
        columnConfirmed: true,
        mappingConfirmed: true,
      }),
    ),
    counts: counts?.length
      ? counts.map((c) => ({
          fileName: c.fileName,
          totalCount: c.totalCount,
          validCount: c.validCount,
          excludeCount: c.excludeCount,
        }))
      : null,
    options: {
      removeDuplicates:
        detail.recipients.remove_duplicates ??
        detail.settings?.remove_duplicates ??
        true,
      useDefaultCountryCode:
        detail.recipients.use_default_country_code ?? false,
      countryCode: detail.recipients.country_code || DEFAULT_COUNTRY_CODE,
      countryIso: isoOf(detail.recipients.country_code || DEFAULT_COUNTRY_CODE),
    },
    settings: settingsFromPayload(detail.settings, base.settings),
    batching: batchingFromPayload(detail.batches, base.batching),
    repeat: repeatFromPayload(
      schedule?.is_recurring,
      schedule?.recurrence,
      base.repeat,
    ),
    schedule: {
      startNow: schedule ? schedule.start_immediately : true,
      time:
        !schedule?.start_immediately &&
        scheduledAt &&
        !Number.isNaN(scheduledAt.getTime())
          ? toLocalDateTime(scheduledAt)
          : "",
    },
  };
}
