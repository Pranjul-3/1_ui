import type {
  CampaignHeaderMapping,
  CampaignPayload,
  CampaignRecipients,
  CampaignSchedule,
  CampaignSender,
  CampaignUpdateRequest,
  CampaignVariable,
  CampaignVariableValue,
} from "@/shared/api/campaign";
import type {
  CampaignDraftState,
  CampaignDraftVariable,
} from "@/shared/slices";
import { localToUtc } from "@/shared/lib";
import { batchesPayload, manualStartOf } from "./batches";
import { recurrencePayload } from "./repeat";
import { canRepeat, primaryFile, START_NOW_DELAY_MS } from "./rules";
import { settingsPayload } from "./settings";
import { testPayloadOf } from "./test";

// Redux draft → the exact request warcs sends (features/campaign/lib/payloadCreator + updateCampaign).

export interface CampaignRequestContext {
  /** Numeric channel id from GET tucs/{tucId} (the TUC's active channels). */
  channelId: number;
  tucId: number;
  updateBy: string;
  /** Injected for tests; defaults to the current time. */
  now?: Date;
}

function senderOf(draft: CampaignDraftState): CampaignSender {
  const { sender } = draft;
  if (draft.channel === "whatsapp") {
    return { waba_id: sender.wabaId ?? "", phone_numbers: sender.phoneNumbers };
  }
  return {
    message_type_id:
      sender.messageTypeId !== null ? String(sender.messageTypeId) : "",
    sender_profile: sender.profileName ?? "",
  };
}

/** Primary file first with every column; other files with only their mapped columns (warcs header_mapping). */
function headerMappingOf(draft: CampaignDraftState): CampaignHeaderMapping[] {
  const primary = primaryFile(draft);
  if (!primary) return [];
  const others = draft.files
    .filter((f) => !f.isPrimary)
    .map<CampaignHeaderMapping>((file) => ({
      file_name: file.name,
      is_primary: false,
      recipient_column_number: file.recipientColumn ?? 0,
      columns: file.mapping.flatMap((source, primaryIndex) =>
        source === null
          ? []
          : [
              {
                column_name: file.columns[source] ?? "",
                primary_file_index: primaryIndex,
                index: source,
              },
            ],
      ),
    }));
  return [
    {
      file_name: primary.name,
      is_primary: true,
      recipient_column_number: primary.recipientColumn ?? 0,
      columns: primary.columns.map((column_name, index) => ({
        column_name,
        primary_file_index: index,
        index,
      })),
    },
    ...others,
  ];
}

/** Upload / Copy Paste send their files + header mapping; Phonebook sends the groups (warcs payloadCreator). */
function recipientsOf(draft: CampaignDraftState): CampaignRecipients {
  const common = {
    input_method: draft.method,
    use_default_country_code: draft.options.useDefaultCountryCode,
    country_code: draft.options.countryCode,
  };
  const excluded =
    draft.excludeNumbers && draft.method !== "phonebook"
      ? draft.excludeFiles.filter((f) => f.status === "ready")
      : [];
  const tail = {
    exclude_numbers_files: excluded.map((f) => ({
      id: f.id,
      name: f.name,
      file_size: f.size,
      file_type: f.type,
      upload_status: "completed",
      upload_progress: 100,
      is_primary: false,
      total_lines: f.totalLines,
    })),
    exclude_numbers: excluded.length > 0,
    remove_duplicates: draft.options.removeDuplicates,
  };
  if (draft.method === "phonebook") {
    return {
      ...common,
      phonebook_group: draft.phonebook.groupIds,
      phonebook_list: [],
      phonebook_group_names: draft.phonebook.groupNames,
      phonebook_group_count: draft.phonebook.count,
      ...tail,
    };
  }
  return {
    ...common,
    uploaded_files: draft.files
      .filter((f) => f.status === "ready")
      .map((f) => ({
        id: f.id,
        name: f.name,
        file_size: f.size,
        file_type: f.type,
        upload_status: "completed",
        upload_progress: 100,
        is_primary: f.isPrimary,
        total_lines: f.totalLines,
      })),
    header_mapping: headerMappingOf(draft),
    ...tail,
  };
}

function valueOf(
  variable: CampaignDraftVariable | undefined,
  primaryColumns: string[],
): CampaignVariableValue | undefined {
  if (!variable) return undefined;
  if (variable.mode === "static")
    return variable.value.trim()
      ? {
          type: "static",
          variable_value: variable.value,
          primary_file_index: -1,
        }
      : undefined;
  if (variable.column === null) return undefined;
  return {
    type: "dynamic",
    variable_value: primaryColumns[variable.column] ?? "",
    primary_file_index: variable.column,
  };
}

/** Every slot of the template, with its value when the user filled it (unnamed slots are sent as they are). */
function variablesOf(draft: CampaignDraftState): CampaignVariable[] {
  const columns = primaryFile(draft)?.columns ?? [];
  return draft.template.slots.map((slot, i) => {
    const value = slot.variable
      ? valueOf(draft.variables[i], columns)
      : undefined;
    return value ? { ...slot, value } : { ...slot };
  });
}

function scheduleOf(draft: CampaignDraftState, now: Date): CampaignSchedule {
  // The time is picked in the browser's own time; the backend gets UTC plus the browser's zone name.
  const time_zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  // Repeat (warcs recurrence): only sent when switched on.
  const repeat =
    canRepeat(draft) && draft.repeat.enabled
      ? { is_recurring: true, recurrence: recurrencePayload(draft.repeat) }
      : { is_recurring: false };
  // Set batches: the schedule is the earliest batch time, never "now" (warcs).
  if (draft.batching.method === "manual") {
    const first = manualStartOf(draft);
    return {
      start_immediately: false,
      schedule_time: first ? first.toISOString() : "",
      time_zone,
      ...repeat,
    };
  }
  if (draft.schedule.startNow) {
    return {
      start_immediately: true,
      schedule_time: new Date(now.getTime() + START_NOW_DELAY_MS).toISOString(),
      time_zone,
      ...repeat,
    };
  }
  return {
    start_immediately: false,
    // Browser-local pick → UTC.
    schedule_time: localToUtc(draft.schedule.time),
    time_zone,
    ...repeat,
  };
}

export function buildCampaignPayload(
  draft: CampaignDraftState,
  ctx: CampaignRequestContext,
  /** Test campaign: send the test numbers and values with the save (warcs). */
  withTest = false,
): CampaignPayload {
  const now = ctx.now ?? new Date();
  return {
    campaign_id: draft.campaignId ?? "",
    channel_id: String(ctx.channelId),
    title: draft.title.trim(),
    sender: senderOf(draft),
    recipients: recipientsOf(draft),
    template: {
      template_id: draft.template.id ?? "",
      template_name: draft.template.name,
      channel: draft.channel ?? "",
      variables: variablesOf(draft),
    },
    batches: batchesPayload(draft, now),
    campaign_schedule: scheduleOf(draft, now),
    settings: settingsPayload(draft),
    preview: { enabled: false },
    test: withTest
      ? { enabled: true, ...testPayloadOf(draft) }
      : { enabled: false, numbers: [], variables: [] },
  };
}

/** PUT campaigns/{id} body (warcs updateCampaign adds these fields around the payload). */
export function buildCampaignUpdateRequest(
  draft: CampaignDraftState,
  ctx: CampaignRequestContext,
  withTest = false,
): CampaignUpdateRequest {
  const now = (ctx.now ?? new Date()).toISOString();
  return {
    ...buildCampaignPayload(draft, ctx, withTest),
    campaign_status: "Draft",
    updated_on: now,
    created_on: now,
    update_by: ctx.updateBy,
    tuc_id: ctx.tucId,
    tenant_id: ctx.tucId,
  };
}
