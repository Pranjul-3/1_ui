import { defineEndpoint } from "../core";
import type {
  CampaignActionParams,
  CampaignTestPayload,
  CampaignCloneParams,
  CampaignDeleteRequest,
  CampaignDetail,
  CampaignFileParams,
  CampaignFileRef,
  CampaignFileType,
  CampaignFileUploadResponse,
  CampaignMediaUploadBody,
  CampaignMediaUploadResponse,
  CampaignMessageResponse,
  CampaignNameCheckRequest,
  CampaignNameCheckResponse,
  CampaignProcessingRequest,
  CampaignProcessingResponse,
  CampaignTemplatesResponse,
  CampaignUpdateRequest,
  PhonebookGroup,
  PhonebookGroupCount,
} from "./campaign.types";

// Real warcs paths (one backend for everything). Dummy responses: shared/api/mocks/campaign.mocks.ts.

const enc = encodeURIComponent;

/** GET campaigns/{tucId}/{status} ("All" = every campaign). */
export const CAMPAIGN_LIST_ENDPOINT = defineEndpoint<
  CampaignDetail[],
  undefined,
  { tucId: number; status: string }
>({
  key: "campaignList",
  contract: {
    shape: "list",
    keys: {
      campaign_id: "string",
      title: "string",
      "campaign_status?": "string",
      created_on: "string",
      updated_on: "string",
      sender: "object",
      recipients: "object",
      template: "object",
      "campaign_schedule?": ["object", "null"],
      "failure_reason?": ["string", "null"],
    },
  },
  method: "GET",
  path: ({ tucId, status }) => `campaigns/${tucId}/${status}`,
  parse: (raw) => (Array.isArray(raw) ? (raw as CampaignDetail[]) : []),
});

/** GET campaigns/{id} (edit and clone read the campaign from here). */
export const CAMPAIGN_BY_ID_ENDPOINT = defineEndpoint<
  CampaignDetail,
  undefined,
  { id: string }
>({
  key: "campaignById",
  contract: {
    shape: "object",
    keys: {
      campaign_id: "string",
      title: "string",
      "campaign_status?": "string",
      sender: "object",
      recipients: "object",
      template: "object",
      "batches?": ["list", "null"],
      "campaign_schedule?": ["object", "null"],
      "settings?": ["object", "null"],
      "processing_files?": ["list", "null"],
    },
  },
  method: "GET",
  path: ({ id }) => `campaigns/${id}`,
});

/** POST campaigns/check_unqiue_name (sic): a free name gives the campaign its id. */
export const CAMPAIGN_NAME_CHECK_ENDPOINT = defineEndpoint<
  CampaignNameCheckResponse,
  CampaignNameCheckRequest
>({
  key: "campaignNameCheck",
  method: "POST",
  path: () => "campaigns/check_unqiue_name",
});

/** PUT campaigns/{id}: saves the whole campaign (create and edit). */
export const CAMPAIGN_UPDATE_ENDPOINT = defineEndpoint<
  CampaignMessageResponse,
  CampaignUpdateRequest,
  { id: string }
>({
  key: "campaignUpdate",
  method: "PUT",
  path: ({ id }) => `campaigns/${id}`,
});

/** GET campaign/schedule/{tucId}/{campaignId}: starts a launched campaign. */
export const CAMPAIGN_SCHEDULE_ENDPOINT = defineEndpoint<
  CampaignMessageResponse,
  undefined,
  CampaignActionParams
>({
  key: "campaignSchedule",
  method: "GET",
  path: ({ tucId, campaignId }) => `campaign/schedule/${tucId}/${campaignId}`,
});

/** POST campaign/test/{tucId}/{campaignId}: sends the saved campaign to the test numbers. */
export const CAMPAIGN_TEST_ENDPOINT = defineEndpoint<
  CampaignMessageResponse,
  CampaignTestPayload,
  CampaignActionParams
>({
  key: "campaignTest",
  method: "POST",
  path: ({ tucId, campaignId }) => `campaign/test/${tucId}/${campaignId}`,
});

/** GET campaign/{pause|resume|cancel|reschedule}/{tucId}/{campaignId} (warcs list actions). */
const statusAction = (action: "pause" | "resume" | "cancel" | "reschedule") =>
  defineEndpoint<CampaignMessageResponse, undefined, CampaignActionParams>({
    key: `campaign-${action}`,
    method: "GET",
    path: ({ tucId, campaignId }) =>
      `campaign/${action}/${tucId}/${campaignId}`,
  });
export const CAMPAIGN_PAUSE_ENDPOINT = statusAction("pause");
export const CAMPAIGN_RESUME_ENDPOINT = statusAction("resume");
export const CAMPAIGN_CANCEL_ENDPOINT = statusAction("cancel");
/** Called instead of the schedule call when a rescheduled campaign is sent again. */
export const CAMPAIGN_RESCHEDULE_ENDPOINT = statusAction("reschedule");

/** DELETE campaign/stop/{tucId}/{campaignId}/{updateBy}: stops for good (no resume). */
export const CAMPAIGN_STOP_ENDPOINT = defineEndpoint<
  CampaignMessageResponse,
  undefined,
  CampaignActionParams & { updateBy: string }
>({
  key: "campaignStop",
  method: "DELETE",
  path: ({ tucId, campaignId, updateBy }) =>
    `campaign/stop/${tucId}/${campaignId}/${encodeURIComponent(updateBy)}`,
});

/** DELETE campaigns/delete */
export const CAMPAIGN_DELETE_ENDPOINT = defineEndpoint<
  CampaignMessageResponse,
  CampaignDeleteRequest
>({
  key: "campaignDelete",
  method: "DELETE",
  path: () => "campaigns/delete",
});

/** GET clone/start/{tucId}/{sourceId}/{newId}: copies a campaign (and its files) to the new id. */
export const CAMPAIGN_CLONE_ENDPOINT = defineEndpoint<
  CampaignMessageResponse,
  undefined,
  CampaignCloneParams
>({
  key: "campaignClone",
  method: "GET",
  path: ({ tucId, sourceId, newId }) =>
    `clone/start/${tucId}/${sourceId}/${newId}`,
});

/* ---------- files ---------- */

/** POST file/upload/...: the raw file is the body (application/octet-stream). */
export const CAMPAIGN_FILE_UPLOAD_ENDPOINT = defineEndpoint<
  CampaignFileUploadResponse,
  File,
  CampaignFileParams
>({
  key: "campaignFileUpload",
  method: "POST",
  path: (p) =>
    `file/upload/${p.fileType}/${p.isPrimary}/${p.tucId}/${p.campaignId}/${enc(p.fileName)}/${p.channelId}`,
  encode: (file) => file,
});

/** GET file/set_primary/{tucId}/{campaignId}/{fileName} */
export const CAMPAIGN_FILE_PRIMARY_ENDPOINT = defineEndpoint<
  CampaignMessageResponse,
  undefined,
  CampaignFileRef
>({
  key: "campaignFilePrimary",
  method: "GET",
  path: (p) => `file/set_primary/${p.tucId}/${p.campaignId}/${enc(p.fileName)}`,
});

/** DELETE file/remove/{fileType}/{tucId}/{campaignId}/{fileName} */
export const CAMPAIGN_FILE_REMOVE_ENDPOINT = defineEndpoint<
  CampaignMessageResponse,
  undefined,
  CampaignFileRef & { fileType: CampaignFileType }
>({
  key: "campaignFileRemove",
  method: "DELETE",
  path: (p) =>
    `file/remove/${p.fileType}/${p.tucId}/${p.campaignId}/${enc(p.fileName)}`,
});

/** POST file/start_processing: counts valid / excluded numbers per file. */
export const CAMPAIGN_FILE_PROCESS_ENDPOINT = defineEndpoint<
  CampaignProcessingResponse,
  CampaignProcessingRequest
>({
  key: "campaignFileProcess",
  method: "POST",
  path: () => "file/start_processing",
});

/* ---------- templates ---------- */

/** GET templates/bot/{wabaId}/channel/{channelId} (WhatsApp). */
export const CAMPAIGN_WA_TEMPLATES_ENDPOINT = defineEndpoint<
  CampaignTemplatesResponse,
  undefined,
  { wabaId: string; channelId: number }
>({
  key: "campaignWaTemplates",
  method: "GET",
  path: ({ wabaId, channelId }) =>
    `templates/bot/${wabaId}/channel/${channelId}`,
});

/** GET templates/tuc/{tucId}/sender_profile/{profile}/msg_type/{messageType} (RCS). */
export const CAMPAIGN_RCS_TEMPLATES_ENDPOINT = defineEndpoint<
  CampaignTemplatesResponse,
  undefined,
  { tucId: number; profile: string; messageType: string }
>({
  key: "campaignRcsTemplates",
  method: "GET",
  path: ({ tucId, profile, messageType }) =>
    `templates/tuc/${tucId}/sender_profile/${enc(profile)}/msg_type/${enc(messageType)}`,
});

/* ---------- phonebook ---------- */

/** GET groups/tucId/{tucId}/phonebookGroups */
export const PHONEBOOK_GROUPS_ENDPOINT = defineEndpoint<
  PhonebookGroup[],
  undefined,
  { tucId: number }
>({
  key: "phonebookGroups",
  method: "GET",
  path: ({ tucId }) => `groups/tucId/${tucId}/phonebookGroups`,
  parse: (raw) => (Array.isArray(raw) ? (raw as PhonebookGroup[]) : []),
});

/** GET getCount/{groupId}: contacts in one group. */
export const PHONEBOOK_GROUP_COUNT_ENDPOINT = defineEndpoint<
  PhonebookGroupCount,
  undefined,
  { groupId: number }
>({
  key: "phonebookGroupCount",
  method: "GET",
  path: ({ groupId }) => `getCount/${groupId}`,
});

/** POST upload/wa/mediaupload: a media file for a variable (form data: phoneNumber, isPoolId, file). */
export const CAMPAIGN_MEDIA_UPLOAD_ENDPOINT = defineEndpoint<
  CampaignMediaUploadResponse,
  CampaignMediaUploadBody
>({
  key: "campaignMediaUpload",
  method: "POST",
  path: () => "upload/wa/mediaupload",
  encode: ({ phoneNumber, file }) => {
    const form = new FormData();
    form.append("phoneNumber", phoneNumber);
    form.append("isPoolId", "false");
    form.append("file", file);
    return form;
  },
});
