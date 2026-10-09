// Request / response shapes of the warcs campaign APIs (shared/api/campaigns, file-operations in warcs-ui).

import type { ChannelKey } from "../channels/channels.types";

/** A campaign's channel: the app's channel key. */
export type CampaignChannelKey = ChannelKey;

/* ---------- variables (template.variables) ---------- */

/** One variable slot of a template, as the template APIs describe it (`variable_details`). */
export interface CampaignVariableSlot {
  variable: string | null;
  componentType: string;
  parameterType: string;
  cardIndex?: number | null;
  domainName?: string | null;
  buttonIndex?: number | null;
  placeHolder?: string;
}

export interface CampaignVariableValue {
  type: "static" | "dynamic";
  variable_value: string;
  /** Column index in the primary file (dynamic) or -1 (static). */
  primary_file_index: number;
}

export type CampaignVariable = CampaignVariableSlot & {
  value?: CampaignVariableValue;
};

/* ---------- recipients ---------- */

export interface CampaignUploadedFile {
  id: string;
  name: string;
  file_size: number;
  file_type: string;
  upload_status?: string;
  upload_progress?: number;
  is_primary?: boolean;
  total_lines?: number;
}

export interface CampaignHeaderMappingColumn {
  column_name: string;
  /** Column index in the primary file this column fills. */
  primary_file_index: number;
  /** Column index in this file. */
  index: number;
}

export interface CampaignHeaderMapping {
  file_name: string;
  is_primary: boolean;
  recipient_column_number: number;
  columns: CampaignHeaderMappingColumn[];
}

/** warcs recipient methods (methodOptions). */
export type CampaignInputMethod = "upload" | "copypaste" | "phonebook";

export interface CampaignRecipients {
  input_method: CampaignInputMethod | string;
  use_default_country_code?: boolean;
  country_code?: string;
  uploaded_files?: CampaignUploadedFile[];
  header_mapping?: CampaignHeaderMapping[];
  exclude_numbers_files?: CampaignUploadedFile[] | null;
  exclude_numbers?: boolean;
  remove_duplicates?: boolean;
  /** Phonebook: group ids (as strings), lists, names and total contacts. */
  phonebook_group?: string[];
  phonebook_list?: string[];
  phonebook_group_names?: string[];
  phonebook_group_count?: number;
}

/* ---------- campaign (PUT body / GET response) ---------- */

export interface CampaignSender {
  waba_id?: string | null;
  phone_numbers?: string[] | null;
  message_type_id?: string;
  message_type?: string | null;
  sender_profile?: string | null;
}

export interface CampaignBatch {
  batch_index: number;
  batch_name: string;
  batch_size: number;
  batch_schedule_interval: string;
  batches_type: string;
  method?: "all" | "split" | "manual";
  /** Manual batches: UTC start time. */
  batch_schedule_time?: string;
}

/** warcs campaign_schedule.recurrence. */
export interface CampaignRecurrence {
  frequency: string;
  frequency_data: {
    interval_enabled: boolean;
    interval_value: number;
    days_of_week: string[];
    dates_of_month: number[];
    months: string[];
    custom_weeks: string[];
    months_of_year: string[];
    specific_dates: string[];
  };
  end_condition: {
    end_type: string;
    occurrence_count: number;
    end_date: string | null;
  };
}

export interface CampaignSchedule {
  start_immediately: boolean;
  schedule_time: string;
  is_recurring: boolean;
  time_zone?: string;
  recurrence?: CampaignRecurrence;
}

/** warcs FinalCampaignPayload, without the parts this app does not use (fallback, direct send, test, pooling). */
export interface CampaignPayload {
  campaign_id: string;
  channel_id: string;
  title: string;
  sender: CampaignSender;
  recipients: CampaignRecipients;
  template: {
    template_id: string;
    template_name: string;
    channel: string;
    variables: CampaignVariable[];
  };
  batches: CampaignBatch[];
  campaign_schedule: CampaignSchedule;
  settings: {
    url_shortener: {
      enabled: boolean;
      domain: string;
      track_location: boolean;
      place_holders: string[];
    };
    expiry: { enabled: boolean; ttl: string; expireTime: string };
  };
  preview: { enabled: boolean };
  test: { enabled: boolean; numbers: string[]; variables: CampaignVariable[] };
}

/** PUT campaigns/{id}: the payload plus the fields warcs updateCampaign adds. */
export interface CampaignUpdateRequest extends CampaignPayload {
  campaign_status: "Draft";
  updated_on: string;
  created_on: string;
  update_by: string;
  tuc_id: number;
  tenant_id: number;
}

export interface CampaignProcessingFile {
  campaign_id: string;
  file_details: Array<{
    fileName: string;
    totalCount: number;
    validCount: number;
    excludeCount: number;
  }>;
}

/** GET campaigns/{id} and every row of GET campaigns/{tucId}/{status}. */
export interface CampaignDetail {
  campaign_id: string;
  channel_id: number;
  title: string;
  campaign_status?: string;
  created_on: string;
  updated_on: string;
  tuc_id: number;
  sender: CampaignSender;
  recipients: CampaignRecipients;
  template: {
    template_id?: string;
    template_name?: string;
    channel?: string;
    variables?: CampaignVariable[];
  };
  batches?: CampaignBatch[];
  campaign_schedule?: CampaignSchedule;
  settings?: {
    remove_duplicates?: boolean;
    url_shortener?: CampaignPayload["settings"]["url_shortener"] | null;
    expiry?: CampaignPayload["settings"]["expiry"] | null;
  };
  processing_files?: CampaignProcessingFile[];
  failure_reason?: string;
}

/* ---------- small calls ---------- */

export interface CampaignNameCheckRequest {
  id: string;
  title: string;
  tuc_id: number;
}

export interface CampaignNameCheckResponse {
  already_exists: boolean;
  campaign_id: string;
}

export interface CampaignDeleteRequest {
  campaign_id: string;
  update_by: string;
}

export interface CampaignCloneParams {
  tucId: number;
  sourceId: string;
  newId: string;
}

/** POST campaign/test/{tucId}/{campaignId} body (warcs use-campaign-test-flow). */
export interface CampaignTestPayload {
  numbers: string[];
  variables: CampaignVariable[];
}

export interface CampaignActionParams {
  tucId: number;
  campaignId: string;
}

export interface CampaignMessageResponse {
  status?: string;
  success?: boolean;
  message?: string;
}

/* ---------- files ---------- */

export type CampaignFileType = "input" | "exclude";

export interface CampaignFileParams {
  fileType: CampaignFileType;
  isPrimary: boolean;
  tucId: number;
  campaignId: string;
  fileName: string;
  channelId: number;
}

/** POST file/upload: keyed by file name; `topLines[0]` is the header row. */
export type CampaignFileUploadResponse = Record<
  string,
  {
    status: "success" | "failed";
    filePath: string;
    topLines: string[];
    totalLines: number;
  }
>;

export interface CampaignFileRef {
  tucId: number;
  campaignId: string;
  fileName: string;
}

export interface CampaignProcessingRequest {
  tuc_id: number;
  campaign_uuid: string;
  recipient_mapping: Array<{
    file_name: string;
    recipient_header_name: string;
    recipient_header_number: number;
  }>;
  options: { exclude_duplicates: boolean; exclude_invalid_numbers: boolean };
  channel_id: number;
}

export interface CampaignFileCount {
  totalCount: number;
  validCount: number;
  excludeCount: number;
  fileName: string;
}

export interface CampaignProcessingResponse {
  status: "success" | "failed";
  file_wise_counts: CampaignFileCount[];
}

/* ---------- phonebook ---------- */

export interface PhonebookGroup {
  group_id: number;
  group_name: string;
}

export interface PhonebookGroupCount {
  count: number;
}

/* ---------- templates usable in a campaign ---------- */

export interface CampaignTemplate {
  id: number;
  template_name: string;
  template_status: string;
  variable_details?: CampaignVariableSlot[];
}

/** Both template lists answer `{ template_details: [{ bot_id, templates }] }`. */
export interface CampaignTemplatesResponse {
  template_details: Array<{ bot_id: string; templates: CampaignTemplate[] }>;
}

/* ---------- media for variables (warcs upload/wa/mediaupload) ---------- */

export interface CampaignMediaUploadBody {
  /** Sending WhatsApp number. */
  phoneNumber: string;
  file: File;
}

export interface CampaignMediaUploadResponse {
  http_status?: number;
  id?: string;
  status?: string;
  /** Public URL of the uploaded file: becomes the variable's value. */
  onextel_media_url: string;
}
