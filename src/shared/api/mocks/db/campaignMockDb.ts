import {
  MOCK_API_TEXT,
  MOCK_CAMPAIGN_TEXT as T,
  MOCK_WA_TEXT,
} from "@/shared/config/constants";
import { mockError } from "../../core";
import type {
  CampaignDetail,
  CampaignFileCount,
  CampaignFileUploadResponse,
  CampaignNameCheckRequest,
  CampaignNameCheckResponse,
  CampaignProcessingRequest,
  CampaignTemplate,
  CampaignTemplatesResponse,
  PhonebookGroup,
  CampaignUpdateRequest,
  CampaignVariableSlot,
} from "../../campaign";
import { rcsMockDb } from "./rcsMockDb";
import { waTemplateMockDb } from "./waTemplateMockDb";
import { MOCK_WABA_IDS } from "./whatsappMockDb";
import { readXlsxRows } from "../lib/readXlsx";

// Stateful dummy campaign backend (kept until the page reloads).

const TUC = 2001;
const WA_CHANNEL = 2;
const RCS_CHANNEL = 3;
const daysAgo = (n: number) =>
  new Date(Date.now() - n * 86_400_000).toISOString();
const daysAhead = (n: number) =>
  new Date(Date.now() + n * 86_400_000).toISOString();

let seq = 1000;
const newId = () => `cmp-${Date.now().toString(36)}-${(seq++).toString(36)}`;

const body = (variable: string, placeHolder: string): CampaignVariableSlot => ({
  variable,
  componentType: "body",
  parameterType: "text",
  placeHolder,
});

const PLACEHOLDER_WA = /{{\s*(\w+)\s*}}/g;
const PLACEHOLDER_RCS = /\[([A-Za-z0-9_]+)\]/g;
const names = (text: string | undefined, re: RegExp) => [
  ...new Set([...(text ?? "").matchAll(re)].map((m) => m[1])),
];

/** WhatsApp variable_details: a media header, {{x}} in header / body text, {{x}} in URL buttons. */
function waSlots(
  components: Array<{
    type: string;
    format?: string;
    text?: string;
    buttons?: Array<{ type: string; url?: string }>;
  }>,
): CampaignVariableSlot[] {
  return components.flatMap<CampaignVariableSlot>((c) => {
    const type = c.type.toLowerCase();
    const format = (c.format ?? "").toUpperCase();
    if (
      type === "header" &&
      ["IMAGE", "VIDEO", "DOCUMENT", "GIF"].includes(format)
    ) {
      return [
        {
          variable: "header_media",
          componentType: "header",
          parameterType: format,
          placeHolder: "{{header_media}}",
        },
      ];
    }
    if (type === "buttons") {
      return (c.buttons ?? []).flatMap((button, buttonIndex) =>
        button.type.toLowerCase() === "url"
          ? names(button.url, PLACEHOLDER_WA).map((v) => ({
              variable: v,
              componentType: "button",
              parameterType: "url",
              buttonIndex,
              placeHolder: `{{${v}}}#url${buttonIndex}`,
            }))
          : [],
      );
    }
    return names(c.text, PLACEHOLDER_WA).map((v) => ({
      variable: v,
      componentType: type,
      parameterType: "text",
      placeHolder: `{{${v}}}`,
    }));
  });
}

/** RCS variable_details: [x] in a media URL → IMAGE, in a suggestion URL → url, anywhere else → text. */
function rcsSlots(data: unknown): CampaignVariableSlot[] {
  const slots = new Map<string, CampaignVariableSlot>();
  const add = (
    variable: string,
    parameterType: string,
    componentType: string,
  ) =>
    slots.set(`${variable}:${parameterType}`, {
      variable,
      componentType,
      parameterType,
      cardIndex: 0,
      placeHolder: `[${variable}]${parameterType === "text" ? "" : `#${parameterType}`}`,
    });
  const walk = (value: unknown, key: string) => {
    if (typeof value === "string") {
      const parameterType =
        key === "mediaUrl" || key === "thumbnailUrl"
          ? "IMAGE"
          : key === "url"
            ? "url"
            : "text";
      const componentType =
        parameterType === "url" ? "suggestion" : "standalone";
      names(value, PLACEHOLDER_RCS).forEach((v) =>
        add(v, parameterType, componentType),
      );
    } else if (Array.isArray(value)) value.forEach((v) => walk(v, key));
    else if (value && typeof value === "object")
      Object.entries(value).forEach(([k, v]) => walk(v, k));
  };
  walk(data, "");
  return [...slots.values()];
}

const phonebookGroups: PhonebookGroup[] = T.phonebookGroups.map(
  (group_name, i) => ({ group_id: 501 + i, group_name }),
);
const GROUP_SIZES = [1250, 87, 3400, 410];

const primaryMapping = {
  file_name: T.files.customers,
  is_primary: true,
  recipient_column_number: 0,
  columns: T.columns.map((column_name, index) => ({
    column_name,
    primary_file_index: index,
    index,
  })),
};

// Each seed is created a minute before the previous one (the list is ordered by creation date, newest
// first), so the seeds keep the order they are written in: the main demo campaigns stay on page 1.
let seedOrder = 0;
const MINUTE_MS = 60_000;

function seedCampaign(
  partial: Partial<CampaignDetail> &
    Pick<CampaignDetail, "campaign_id" | "title" | "campaign_status">,
): CampaignDetail {
  seedOrder += 1;
  return {
    channel_id: WA_CHANNEL,
    created_on: new Date(
      new Date(daysAgo(3)).getTime() - seedOrder * MINUTE_MS,
    ).toISOString(),
    updated_on: daysAgo(1),
    tuc_id: TUC,
    sender: { waba_id: MOCK_WABA_IDS[0], phone_numbers: ["+91 98765 43210"] },
    recipients: {
      input_method: "upload",
      remove_duplicates: true,
      use_default_country_code: false,
      country_code: "+91",
      uploaded_files: [
        {
          id: "f-1",
          name: T.files.customers,
          file_size: 2048,
          file_type: "text/csv",
          is_primary: true,
          total_lines: 120,
        },
      ],
      header_mapping: [primaryMapping],
    },
    template: {
      template_id: "301",
      template_name: MOCK_WA_TEXT.seed.welcome.name,
      channel: "whatsapp",
      variables: [
        {
          ...body("1", "{{1}}"),
          value: {
            type: "dynamic",
            variable_value: "first_name",
            primary_file_index: 1,
          },
        },
        {
          ...body("2", "{{2}}"),
          value: {
            type: "static",
            variable_value: "WELCOME10",
            primary_file_index: -1,
          },
        },
      ],
    },
    batches: [
      {
        batch_index: 1,
        batch_name: "batch1",
        batch_size: 118,
        batch_schedule_interval: "00:00:00",
        batches_type: "initial",
        method: "all",
      },
    ],
    campaign_schedule: {
      start_immediately: true,
      schedule_time: daysAgo(1),
      is_recurring: false,
    },
    processing_files: [
      {
        campaign_id: partial.campaign_id,
        file_details: [
          {
            fileName: T.files.customers,
            totalCount: 120,
            validCount: 118,
            excludeCount: 2,
          },
        ],
      },
    ],
    ...partial,
  };
}

/** An RCS sender + text template (the RCS demo campaigns). */
const rcsParts = (): Pick<
  CampaignDetail,
  "channel_id" | "sender" | "template"
> => ({
  channel_id: RCS_CHANNEL,
  sender: { sender_profile: "Relaycast Bank", message_type_id: "1" },
  template: {
    template_id: "101",
    template_name: MOCK_API_TEXT.seedTextName,
    channel: "rcs",
    variables: [
      {
        variable: "name",
        componentType: "standalone",
        parameterType: "cardDescription",
        cardIndex: 0,
        placeHolder: "[name]",
        value: {
          type: "dynamic",
          variable_value: "first_name",
          primary_file_index: 1,
        },
      },
    ],
  },
});

const campaigns = new Map<string, CampaignDetail>(
  [
    seedCampaign({
      campaign_id: "cmp-seed-1",
      title: T.seed.welcome,
      campaign_status: "Draft",
    }),
    seedCampaign({
      campaign_id: "cmp-seed-2",
      title: T.seed.reminder,
      campaign_status: "scheduled",
      channel_id: RCS_CHANNEL,
      sender: { sender_profile: "Relaycast Bank", message_type_id: "1" },
      template: {
        template_id: "101",
        template_name: MOCK_API_TEXT.seedTextName,
        channel: "rcs",
        variables: [
          {
            variable: "name",
            componentType: "standalone",
            parameterType: "cardDescription",
            cardIndex: 0,
            placeHolder: "[name]",
            value: {
              type: "dynamic",
              variable_value: "first_name",
              primary_file_index: 1,
            },
          },
        ],
      },
      campaign_schedule: {
        start_immediately: false,
        schedule_time: daysAhead(2),
        is_recurring: false,
      },
    }),
    seedCampaign({
      campaign_id: "cmp-seed-3",
      title: T.seed.festive,
      campaign_status: "completed",
      updated_on: daysAgo(6),
    }),
    seedCampaign({
      campaign_id: "cmp-seed-4",
      title: T.seed.flash,
      campaign_status: "Running",
      updated_on: daysAgo(2),
    }),
    seedCampaign({
      campaign_id: "cmp-seed-5",
      title: T.seed.loyalty,
      campaign_status: "paused",
      updated_on: daysAgo(3),
    }),
    // RCS campaigns that have sent (their reports can be opened).
    seedCampaign({
      campaign_id: "cmp-seed-13",
      title: T.seed.rcsRunning,
      campaign_status: "Running",
      updated_on: daysAgo(1),
      ...rcsParts(),
    }),
    seedCampaign({
      campaign_id: "cmp-seed-14",
      title: T.seed.rcsCompleted,
      campaign_status: "completed",
      updated_on: daysAgo(4),
      ...rcsParts(),
    }),
    // One campaign for every other status, so each status (chip colour, filter, actions) can be seen.
    seedCampaign({
      campaign_id: "cmp-seed-6",
      title: T.seed.created,
      campaign_status: "created",
      updated_on: daysAgo(1),
    }),
    seedCampaign({
      campaign_id: "cmp-seed-7",
      title: T.seed.tested,
      campaign_status: "tested",
      updated_on: daysAgo(4),
    }),
    seedCampaign({
      campaign_id: "cmp-seed-8",
      title: T.seed.pending,
      campaign_status: "pending",
      updated_on: daysAgo(5),
    }),
    seedCampaign({
      campaign_id: "cmp-seed-9",
      title: T.seed.rejected,
      campaign_status: "rejected",
      updated_on: daysAgo(7),
    }),
    seedCampaign({
      campaign_id: "cmp-seed-10",
      title: T.seed.stopped,
      campaign_status: "stopped",
      updated_on: daysAgo(8),
      failure_reason: T.seed.stopReason,
    }),
    seedCampaign({
      campaign_id: "cmp-seed-11",
      title: T.seed.cancelled,
      campaign_status: "cancelled",
      updated_on: daysAgo(9),
    }),
    seedCampaign({
      campaign_id: "cmp-seed-12",
      title: T.seed.failed,
      campaign_status: "failed",
      updated_on: daysAgo(10),
      failure_reason: T.seed.failureReason,
    }),
  ].map((c) => [c.campaign_id, c]),
);

/** Files uploaded per campaign: name → { header, lines }. */
const files = new Map<
  string,
  Map<string, { columns: string[]; totalLines: number }>
>();
const filesOf = (campaignId: string) => {
  let map = files.get(campaignId);
  if (!map) files.set(campaignId, (map = new Map()));
  return map;
};

const get = (id: string) => campaigns.get(id) ?? mockError(404, T.notFound(id));
const copy = <V>(value: V): V => JSON.parse(JSON.stringify(value)) as V;

const FINAL_STATUSES = ["completed", "cancelled", "stopped", "failed"];

export const campaignMockDb = {
  list: (tucId: number) =>
    [...campaigns.values()]
      .filter((c) => c.tuc_id === tucId)
      .sort((a, b) => b.created_on.localeCompare(a.created_on)),

  get,

  /** A free name gets an id and a "Created" campaign (warcs: the name check creates it). */
  checkName({
    id,
    title,
    tuc_id,
  }: CampaignNameCheckRequest): CampaignNameCheckResponse {
    const taken = [...campaigns.values()].some(
      (c) =>
        c.tuc_id === tuc_id &&
        c.campaign_id !== id &&
        c.title.trim().toLowerCase() === title.trim().toLowerCase(),
    );
    if (taken) return { already_exists: true, campaign_id: "" };
    const campaignId = id || newId();
    const existing = campaigns.get(campaignId);
    if (existing) existing.title = title;
    else
      campaigns.set(campaignId, {
        campaign_id: campaignId,
        title,
        campaign_status: "created",
        channel_id: 0,
        tuc_id,
        created_on: new Date().toISOString(),
        updated_on: new Date().toISOString(),
        sender: {},
        recipients: { input_method: "upload" },
        template: {},
      });
    return { already_exists: false, campaign_id: campaignId };
  },

  save(campaignId: string, request: CampaignUpdateRequest) {
    const previous = campaigns.get(campaignId);
    const counts = previous?.processing_files;
    campaigns.set(campaignId, {
      ...copy(request),
      campaign_id: campaignId,
      channel_id: Number(request.channel_id),
      campaign_status: "Draft",
      created_on: previous?.created_on ?? request.created_on,
      processing_files: counts,
    });
    return { status: "success", message: T.saved };
  },

  schedule(campaignId: string) {
    const c = get(campaignId);
    c.campaign_status = c.campaign_schedule?.start_immediately
      ? "Running"
      : "scheduled";
    c.updated_on = new Date().toISOString();
    return { status: "success", message: T.scheduled };
  },

  /** Pause / resume / cancel / stop / reschedule: just the status, like the real service. */
  setStatus(campaignId: string, status: string, message: string) {
    const c = get(campaignId);
    // A finished campaign can't change any more (as the real server answers).
    const current = c.campaign_status ?? "";
    if (FINAL_STATUSES.includes(current.toLowerCase()))
      mockError(409, T.actions.alreadyFinal(current));
    c.campaign_status = status;
    c.updated_on = new Date().toISOString();
    return { status: "success", message };
  },

  remove(campaignId: string) {
    get(campaignId);
    campaigns.delete(campaignId);
    return { success: true, message: T.deleted };
  },

  /** Copies everything except id / title / status into the campaign the name check created. */
  clone(sourceId: string, newCampaignId: string) {
    const source = get(sourceId);
    const target = get(newCampaignId);
    campaigns.set(newCampaignId, {
      ...copy(source),
      campaign_id: newCampaignId,
      title: target.title,
      campaign_status: "Draft",
      created_on: target.created_on,
      updated_on: new Date().toISOString(),
    });
    const sourceFiles = files.get(sourceId);
    if (sourceFiles) files.set(newCampaignId, new Map(sourceFiles));
    return { status: "success", message: T.cloned };
  },

  /* ---------- files ---------- */

  async upload(
    campaignId: string,
    file: File,
  ): Promise<CampaignFileUploadResponse> {
    // The backend answers the first lines as text; .xlsx rows are joined with commas.
    const lines = file.name.toLowerCase().endsWith(".xlsx")
      ? (await readXlsxRows(file))
          .filter((r) => r.some((c) => c.trim()))
          .map((r) => r.join(","))
      : (await file.text()).split(/\r?\n/).filter((l) => l.trim() !== "");
    if (!lines.length) mockError(400, T.emptyFile);
    const columns = lines[0]
      .split(/[,;\t]/)
      .map((c) => c.trim().replace(/^"|"$/g, ""));
    filesOf(campaignId).set(file.name, {
      columns,
      totalLines: lines.length - 1,
    });
    return {
      [file.name]: {
        status: "success",
        filePath: `/uploads/${campaignId}/${file.name}`,
        topLines: lines.slice(0, 11),
        totalLines: lines.length - 1,
      },
    };
  },

  removeFile(campaignId: string, fileName: string) {
    filesOf(campaignId).delete(fileName);
    return { status: "success", message: T.removed };
  },

  setPrimary: () => ({ status: "success", message: T.primarySet }),

  /** About 1 in 20 numbers is invalid; duplicates are not detected by the dummy. */
  process(request: CampaignProcessingRequest) {
    const stored = filesOf(request.campaign_uuid);
    const file_wise_counts: CampaignFileCount[] = request.recipient_mapping.map(
      (m) => {
        const total = stored.get(m.file_name)?.totalLines ?? 0;
        const excluded = Math.floor(total / 20);
        return {
          fileName: m.file_name,
          totalCount: total,
          validCount: total - excluded,
          excludeCount: excluded,
        };
      },
    );
    const campaign = campaigns.get(request.campaign_uuid);
    if (campaign)
      campaign.processing_files = [
        { campaign_id: request.campaign_uuid, file_details: file_wise_counts },
      ];
    return { status: "success" as const, file_wise_counts };
  },

  /* ---------- templates ---------- */

  waTemplates(wabaId: string): CampaignTemplatesResponse {
    const templates = waTemplateMockDb
      .forBot(wabaId)
      .map<CampaignTemplate>(({ detail, status }) => ({
        id: detail.id,
        template_name: detail.template_name,
        template_status: status,
        variable_details: waSlots(detail.request.components),
      }));
    return { template_details: [{ bot_id: wabaId, templates }] };
  },
  rcsTemplates(
    profile: string,
    messageType: string,
  ): CampaignTemplatesResponse {
    const templates = rcsMockDb
      .forSender(profile, messageType)
      .map<CampaignTemplate>(({ detail, status }) => ({
        id: detail.id,
        template_name: detail.template_name,
        template_status: status,
        variable_details: rcsSlots(detail.request.rich_template_data),
      }));
    return { template_details: [{ bot_id: profile, templates }] };
  },

  /* ---------- phonebook ---------- */

  phonebookGroups: () => phonebookGroups,
  groupCount: (groupId: number) => ({ count: GROUP_SIZES[groupId - 501] ?? 0 }),
};
