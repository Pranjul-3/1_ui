import { MOCK_API_TEXT as T, MOCK_BULK_TEXT } from "@/shared/config/constants";
import { mockError } from "../../core";
import type { TucChannel } from "../../channels/channels.types";
import type { MessageType } from "../../message-types/messageTypes.types";
import type { RcsBusinessResponse } from "../../rcs-business/rcsBusiness.types";
import type {
  RcsCard,
  RcsRichTemplateData,
  RcsTemplateDetail,
  RcsTemplateListItem,
  RcsTemplateListRequest,
  RcsTemplateListResponse,
  RcsTemplateStatus,
  RcsTemplateSubmission,
} from "../../rcs-template/rcsTemplate.types";
import type { TemplatePayloadProvider } from "../../template-payload-providers/templatePayloadProviders.types";

/* ---------------- static reference data ---------------- */

export const MOCK_RCS_CHANNEL_ID = 3;

/** Channels on the demo TUC (GET tucs/{tucId}), shaped like the real answer. Set a status to 0 to try a TUC without it. */
export const mockTucChannels: TucChannel[] = [
  {
    id: MOCK_RCS_CHANNEL_ID,
    status: 1,
    channel_name: "RCS",
    is_embedded: false,
  },
  {
    id: 2,
    status: 1,
    channel_name: "WHATSAPP",
    is_embedded: true,
    providers: [9, 371],
    is_primary_provider: 9,
    wa_currency: "AUD",
  },
];

const JIO = 11;
const VI = 12;

export const mockPayloadProviders: TemplatePayloadProvider[] = [
  {
    id: JIO,
    provider_name: T.rcsProviders.jio,
    is_tenant_approve: false,
    template_payload_type: "jio",
    channel_id: MOCK_RCS_CHANNEL_ID,
    data: {},
    status: 1,
    is_direct_meta: false,
    connectivity_id: 1,
  },
  {
    id: VI,
    provider_name: T.rcsProviders.vi,
    is_tenant_approve: false,
    template_payload_type: "vi",
    channel_id: MOCK_RCS_CHANNEL_ID,
    data: {},
    status: 1,
    is_direct_meta: false,
    connectivity_id: 1,
  },
];

export const mockMessageTypes: MessageType[] = [
  { id: 1, name: T.rcsMessageTypes.transactional, status: 1 },
  { id: 2, name: T.rcsMessageTypes.promotional, status: 1 },
  { id: 3, name: T.rcsMessageTypes.otp, status: 1 },
];

const business: RcsBusinessResponse = {
  tuc_id: 2001,
  tuc_name: T.rcsTucName,
  sender_profile_name: [
    {
      profile_name: T.rcsProfiles.bank,
      profile_config: [
        {
          msg_type_id: 1,
          msg_type_config: [
            {
              id: 1,
              status: 1,
              provider_id: JIO,
              data: { waba_bot_id: "bot_bank_txn" },
            },
          ],
        },
        {
          msg_type_id: 2,
          msg_type_config: [
            {
              id: 2,
              status: 1,
              provider_id: JIO,
              data: { waba_bot_id: "bot_bank_promo" },
            },
          ],
        },
      ],
    },
    {
      profile_name: T.rcsProfiles.retail,
      profile_config: [
        {
          msg_type_id: 3,
          msg_type_config: [
            {
              id: 3,
              status: 1,
              provider_id: VI,
              data: { waba_bot_id: "bot_retail_otp" },
            },
          ],
        },
      ],
    },
  ],
};

export const mockDomains = ["https://ox1.in", "https://rclk.in"];

/* ---------------- templates (stateful) ---------------- */

interface StoredTemplate {
  detail: RcsTemplateDetail;
  status: RcsTemplateStatus;
  /** Shown as the rejection reason (data.reason) in the list. */
  reason?: string;
}

const SAMPLE_IMAGE = "https://picsum.photos/seed/relaycast/1440/720";
const now = () => new Date().toISOString();

/** Which profile / message type a bot id belongs to (the backend stores it with the template). */
function profileForBot(botId: string) {
  for (const profile of business.sender_profile_name) {
    for (const config of profile.profile_config) {
      const active = config.msg_type_config.find(
        (c) => c.status === 1 && c.data.waba_bot_id === botId,
      );
      if (active) {
        const type = mockMessageTypes.find((m) => m.id === config.msg_type_id);
        return {
          profile: profile.profile_name,
          messageType: type?.name.toLowerCase() ?? "",
          providerId: active.provider_id ?? 0,
        };
      }
    }
  }
  return mockError(400, `bot_id ${botId} is not configured`);
}

function makeDetail(
  id: number,
  botId: string,
  data: RcsRichTemplateData,
  files: string[],
  status: string,
): RcsTemplateDetail {
  const owner = profileForBot(botId);
  return {
    id,
    template_name: data.name,
    template_status: status,
    template_type: data.type,
    provider_id: owner.providerId,
    bot_id: botId,
    created_on: now(),
    updated_on: now(),
    onextel_template_id: `OX${id}`,
    sender_profile: owner.profile,
    message_type: owner.messageType,
    request: { rich_template_data: data, multimedia_files: files },
    response: { templateModel: {} },
    variable_details: [],
  };
}

const templates = new Map<number, StoredTemplate>([
  [
    101,
    {
      status: "Approved",
      detail: makeDetail(
        101,
        "bot_bank_txn",
        {
          name: T.seedTextName,
          type: "text_message",
          textMessageContent: T.seedText,
          templateState: "Create",
          suggestions: [
            {
              suggestionType: "reply",
              displayText: T.seedReply,
              postback: "explore",
            },
            {
              suggestionType: "url_action",
              displayText: T.seedUrlButton,
              postback: "visit",
              url: "https://example.com",
              application: "BROWSER",
            },
          ],
        },
        [],
        "APPROVED",
      ),
    },
  ],
  [
    102,
    {
      status: "Pending",
      detail: makeDetail(
        102,
        "bot_bank_promo",
        {
          name: T.seedCardName,
          type: "rich_card",
          orientation: "VERTICAL",
          height: "MEDIUM_HEIGHT",
          templateState: "Create",
          standAlone: {
            cardTitle: T.seedCardTitle,
            cardDescription: T.seedCardDescription,
            fileName: "",
            mediaUrl: SAMPLE_IMAGE,
            suggestions: [
              {
                suggestionType: "reply",
                displayText: T.seedCardReply,
                postback: "shop",
              },
            ],
          },
        },
        [],
        "PENDING",
      ),
    },
  ],
  [
    105,
    {
      status: "Approved",
      detail: makeDetail(
        105,
        "bot_bank_txn",
        {
          name: T.seedMediaName,
          type: "rich_card",
          orientation: "VERTICAL",
          height: "MEDIUM_HEIGHT",
          templateState: "Create",
          standAlone: {
            cardTitle: T.seedMediaTitle,
            cardDescription: T.seedMediaDescription,
            fileName: "",
            mediaUrl: T.seedMediaBanner,
            suggestions: [
              {
                suggestionType: "url_action",
                displayText: T.seedMediaTrack,
                postback: "track",
                url: T.seedMediaUrl,
                application: "BROWSER",
              },
            ],
          },
        },
        [],
        "APPROVED",
      ),
    },
  ],
  [
    103,
    {
      status: "Rejected",
      reason: T.seedRejectedReason,
      detail: makeDetail(
        103,
        "bot_bank_promo",
        {
          name: T.seedRejectedName,
          type: "text_message",
          textMessageContent: T.seedRejectedText,
          templateState: "Create",
          suggestions: [],
        },
        [],
        "REJECTED",
      ),
    },
  ],
  [
    104,
    {
      status: "Rejected",
      reason: T.seedRejectedLongReason,
      detail: makeDetail(
        104,
        "bot_bank_txn",
        {
          name: T.seedRejectedLongName,
          type: "text_message",
          textMessageContent: T.seedRejectedLongText,
          templateState: "Create",
          suggestions: [],
        },
        [],
        "REJECTED",
      ),
    },
  ],
]);

// More templates (so the list has 10+ rows): text messages with mixed status and sender.
const RCS_BULK_STATUSES: Array<[RcsTemplateStatus, string]> = [
  ["Approved", "APPROVED"],
  ["Pending", "PENDING"],
  ["Approved", "APPROVED"],
  ["Rejected", "REJECTED"],
];
MOCK_BULK_TEXT.topics.forEach((topic, i) => {
  const id = 200 + i;
  const [status, raw] = RCS_BULK_STATUSES[i % RCS_BULK_STATUSES.length];
  templates.set(id, {
    status,
    reason:
      status === "Rejected" ? MOCK_BULK_TEXT.rcsRejectedReason : undefined,
    detail: makeDetail(
      id,
      i % 2 ? "bot_bank_promo" : "bot_bank_txn",
      {
        name: MOCK_BULK_TEXT.rcsName(topic, i + 1),
        type: "text_message",
        textMessageContent: MOCK_BULK_TEXT.rcsText(topic),
        templateState: "Create",
        suggestions: [],
      },
      [],
      raw,
    ),
  });
});

/** New templates get the next free id (after every seeded one, so none is overwritten). */
let nextId = Math.max(...templates.keys()) + 1;

/** Uploaded files get a local URL so previews of saved templates work in demo mode. */
function attachUploadUrls(
  data: RcsRichTemplateData,
  files: File[],
): RcsRichTemplateData {
  const urlFor = (name?: string) => {
    const file = name ? files.find((f) => f.name === name) : undefined;
    return file ? URL.createObjectURL(file) : undefined;
  };
  const card = (c: RcsCard): RcsCard => ({
    ...c,
    mediaUrl: urlFor(c.fileName) ?? c.mediaUrl,
    thumbnailUrl: urlFor(c.thumbnailFileName) ?? c.thumbnailUrl,
  });
  switch (data.type) {
    case "rich_card":
      return { ...data, standAlone: card(data.standAlone) };
    case "carousel":
      return { ...data, carouselList: data.carouselList.map(card) };
    default:
      return data;
  }
}

const toListItem = ({
  detail,
  status,
  reason,
}: StoredTemplate): RcsTemplateListItem => ({
  id: String(detail.id),
  template_name: detail.template_name,
  status: [status],
  created_on: detail.created_on,
  updated_on: detail.updated_on,
  type: detail.template_type,
  data: reason ? { reason } : null,
});

export const rcsMockDb = {
  getBusiness(tucId: number, channelId: number): RcsBusinessResponse {
    if (tucId !== business.tuc_id || channelId !== MOCK_RCS_CHANNEL_ID)
      return { tuc_id: tucId, tuc_name: "", sender_profile_name: [] };
    return business;
  },

  /** Templates of a sender profile + message type (lower-case name), with their status (campaign template list). */
  forSender(
    profile: string,
    messageType: string,
  ): Array<{ detail: RcsTemplateDetail; status: string }> {
    return [...templates.values()]
      .filter(
        (t) =>
          t.detail.sender_profile === profile &&
          t.detail.message_type === messageType,
      )
      .map((t) => ({ detail: t.detail, status: t.status }));
  },

  getTemplate(id: number): RcsTemplateDetail {
    return templates.get(id)?.detail ?? mockError(404, T.templateNotFound(id));
  },

  list(request: RcsTemplateListRequest): RcsTemplateListResponse {
    const nameFilter = request.template_name?.toLowerCase();
    let rows = [...templates.values()].filter(
      ({ detail, status }) =>
        detail.sender_profile === request.sender_profile &&
        detail.message_type === request.message_type &&
        (!nameFilter ||
          detail.template_name.toLowerCase().includes(nameFilter)) &&
        (!request.template_type ||
          detail.template_type === request.template_type) &&
        (!request.status?.length || request.status.includes(status)),
    );
    const column = request.sort_by_column ?? "updated_on";
    const sortValue = (t: StoredTemplate) =>
      column === "template_name"
        ? t.detail.template_name
        : column === "status"
          ? t.status
          : column === "template_type"
            ? t.detail.template_type
            : t.detail.updated_on;
    rows = rows.sort(
      (a, b) =>
        sortValue(a).localeCompare(sortValue(b)) * (request.is_asc ? 1 : -1),
    );
    const start = (request.page_no - 1) * request.limit;
    return {
      page_details: {
        pageNo: request.page_no,
        limit: request.limit,
        total_count: rows.length,
      },
      data: rows.slice(start, start + request.limit).map(toListItem),
    };
  },

  create(submission: RcsTemplateSubmission): RcsTemplateDetail {
    const name = submission.payload.template_name;
    const duplicate = [...templates.values()].some(
      (t) =>
        t.detail.template_name === name &&
        t.detail.bot_id === submission.payload.bot_id,
    );
    if (duplicate) mockError(400, T.templateExists(name));
    const id = nextId++;
    const data = attachUploadUrls(
      submission.provider.rich_template_data,
      submission.files,
    );
    const detail = makeDetail(
      id,
      submission.payload.bot_id,
      data,
      submission.provider.multimedia_files,
      "PENDING",
    );
    templates.set(id, { detail, status: "Pending" });
    return detail;
  },

  update(submission: RcsTemplateSubmission): RcsTemplateDetail {
    const id = Number(submission.payload.template_id);
    const existing =
      templates.get(id) ?? mockError(404, T.templateNotFound(id));
    const data = attachUploadUrls(
      submission.provider.rich_template_data,
      submission.files,
    );
    const detail = {
      ...makeDetail(
        id,
        submission.payload.bot_id,
        data,
        submission.provider.multimedia_files,
        "PENDING",
      ),
      created_on: existing.detail.created_on,
    };
    templates.set(id, { detail, status: "Pending" });
    return detail;
  },

  remove(id: number) {
    if (!templates.delete(id)) mockError(404, T.templateNotFound(id));
    return { success: true, message: T.templateDeleted };
  },
};
