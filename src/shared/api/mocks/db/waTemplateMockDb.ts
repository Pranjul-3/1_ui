import { MOCK_BULK_TEXT, MOCK_WA_TEXT as T } from "@/shared/config/constants";
import { mockError } from "../../core";
import type {
  WaCreateRequest,
  WaMetaTemplate,
  WaTemplateDetail,
  WaTemplateListItem,
  WaTemplateListRequest,
  WaTemplateListResponse,
  WaTemplateStatus,
  WaSyncResponse,
  WaUpdateRequest,
} from "../../wa-template";
import { MOCK_WABA_IDS } from "./whatsappMockDb";

// Stateful dummy backend for WhatsApp templates (kept until the page reloads).

const [WABA_A, WABA_B, WABA_C] = MOCK_WABA_IDS;
const S = T.seed;

interface StoredTemplate {
  detail: WaTemplateDetail;
  status: WaTemplateStatus;
  quality: string | null;
  reason?: string;
  /** Delete fails while active campaigns use it (warcs shows a special message). */
  usedInCampaigns?: boolean;
}

const daysAgo = (n: number) =>
  new Date(Date.now() - n * 86_400_000).toISOString();

function makeDetail(
  id: number,
  templateType: string,
  meta: WaMetaTemplate,
  metaId: string | undefined,
  updated: string,
  botId: string = WABA_A,
): WaTemplateDetail {
  return {
    id,
    template_name: meta.name,
    template_status: "",
    template_type: templateType,
    meta_template_id: metaId,
    language: meta.language,
    bot_id: botId,
    created_on: updated,
    updated_on: updated,
    request: meta,
    data: { web_template_type: templateType },
  };
}

const seed: StoredTemplate[] = [
  {
    status: "APPROVED",
    quality: T.quality.high,
    detail: makeDetail(
      301,
      "Custom",
      {
        name: S.welcome.name,
        language: "en",
        category: "MARKETING",
        components: [
          { type: "header", format: "text", text: S.welcome.header },
          {
            type: "body",
            text: S.welcome.body,
            example: { body_text: [[...S.welcome.examples]] },
          },
          { type: "footer", text: S.welcome.footer },
          {
            type: "buttons",
            buttons: [{ type: "quick_reply", text: S.welcome.quickReply }],
          },
        ],
      },
      "880001",
      daysAgo(2),
    ),
  },
  {
    status: "PENDING",
    quality: null,
    detail: makeDetail(
      302,
      "Order Status",
      {
        name: S.order.name,
        language: "en_US",
        category: "UTILITY",
        sub_category: "ORDER_STATUS",
        components: [
          {
            type: "body",
            text: S.order.body,
            example: { body_text: [[...S.order.examples]] },
          },
          { type: "footer", text: S.order.footer },
        ],
      },
      undefined,
      daysAgo(1),
      WABA_B,
    ),
  },
  {
    status: "APPROVED",
    quality: T.quality.high,
    usedInCampaigns: true,
    detail: makeDetail(
      303,
      "One-time Passcode",
      {
        name: S.otp.name,
        language: "en",
        category: "AUTHENTICATION",
        components: [
          { type: "body", add_security_recommendation: true },
          { type: "footer", code_expiration_minutes: 10 },
          {
            type: "buttons",
            buttons: [
              { type: "otp", text: "Copy Code", otp_type: "COPY_CODE" },
            ],
          },
        ],
      },
      "880003",
      daysAgo(5),
    ),
  },
  {
    status: "REJECTED",
    quality: null,
    reason: T.rejected,
    detail: makeDetail(
      304,
      "Limited-Time Offer",
      {
        name: S.lto.name,
        language: "en",
        category: "MARKETING",
        components: [
          {
            type: "header",
            format: "image",
            example: { header_handle: ["4::mock-seed-image"] },
          },
          {
            type: "limited_time_offer",
            limited_time_offer: { text: S.lto.offer, has_expiration: true },
          },
          {
            type: "body",
            text: S.lto.body,
            example: { body_text: [[...S.lto.examples]] },
          },
          {
            type: "buttons",
            buttons: [
              { type: "copy_code", example: S.lto.code },
              { type: "url", text: S.lto.visit, url: S.lto.url },
            ],
          },
        ],
      },
      "880004",
      daysAgo(8),
      WABA_C,
    ),
  },
  {
    status: "APPROVED",
    quality: T.quality.medium,
    detail: makeDetail(
      305,
      "Flows",
      {
        name: S.flow.name,
        language: "hi",
        category: "UTILITY",
        components: [
          { type: "body", text: S.flow.body },
          {
            type: "buttons",
            buttons: [
              {
                type: "flow",
                text: S.flow.button,
                flow_id: S.flow.flowId,
                flow_action: "navigate",
                navigate_screen: S.flow.screen,
              },
            ],
          },
        ],
      },
      "880005",
      daysAgo(12),
      WABA_B,
    ),
  },
  {
    status: "APPROVED",
    quality: T.quality.high,
    detail: makeDetail(
      306,
      "Catalog",
      {
        name: S.catalog.name,
        language: "en",
        category: "MARKETING",
        components: [
          { type: "body", text: S.catalog.body },
          {
            type: "buttons",
            buttons: [{ type: "catalog", text: "View catalog" }],
          },
        ],
      },
      "880006",
      daysAgo(3),
    ),
  },
  {
    status: "PENDING",
    quality: null,
    detail: makeDetail(
      307,
      "Carousel",
      {
        name: S.carousel.name,
        language: "en",
        category: "MARKETING",
        components: [
          {
            type: "body",
            text: S.carousel.body,
            example: { body_text: [[...S.carousel.examples]] },
          },
          {
            type: "carousel",
            cards: S.carousel.cards.map((text, i) => ({
              components: [
                {
                  type: "header",
                  format: "image",
                  example: { header_handle: [`4::mock-card-${i + 1}`] },
                },
                { type: "body", text },
                {
                  type: "buttons",
                  buttons: [
                    { type: "quick_reply", text: S.carousel.more },
                    { type: "url", text: S.carousel.shop, url: S.carousel.url },
                  ],
                },
              ],
            })),
          },
        ],
      },
      "880007",
      daysAgo(4),
    ),
  },
  {
    status: "APPROVED",
    quality: T.quality.high,
    detail: makeDetail(
      308,
      "Custom",
      {
        name: S.media.name,
        language: "en",
        category: "MARKETING",
        components: [
          {
            type: "header",
            format: "image",
            example: { header_handle: ["4::mock-spring-image"] },
          },
          {
            type: "body",
            text: S.media.body,
            example: { body_text: [[...S.media.examples]] },
          },
          {
            type: "buttons",
            buttons: [
              {
                type: "url",
                text: S.media.shop,
                url: S.media.url,
                example: [S.media.urlExample],
              },
              { type: "quick_reply", text: S.media.reply },
            ],
          },
        ],
      },
      "880008",
      daysAgo(1),
    ),
  },
];

const templates = new Map<number, StoredTemplate>(
  seed.map((t) => [t.detail.id, t]),
);

// More templates (so the list has 10+ rows): body-only, mixed status, category, language and WABA.
const WA_BULK_STATUSES: WaTemplateStatus[] = [
  "APPROVED",
  "PENDING",
  "APPROVED",
  "REJECTED",
  "PAUSED",
];
MOCK_BULK_TEXT.topics.forEach((topic, i) => {
  const id = 400 + i;
  const status = WA_BULK_STATUSES[i % WA_BULK_STATUSES.length];
  templates.set(id, {
    status,
    quality:
      status === "APPROVED"
        ? i % 2
          ? T.quality.medium
          : T.quality.high
        : null,
    reason: status === "REJECTED" ? MOCK_BULK_TEXT.waRejectedReason : undefined,
    detail: makeDetail(
      id,
      "Custom",
      {
        name: MOCK_BULK_TEXT.waName(topic, i + 1),
        language: i % 3 === 2 ? "hi" : "en",
        category: i % 2 ? "UTILITY" : "MARKETING",
        components: [
          {
            type: "body",
            text: MOCK_BULK_TEXT.waBody(topic),
            example: { body_text: [[MOCK_BULK_TEXT.waExample]] },
          },
        ],
      },
      status === "APPROVED" || status === "PAUSED"
        ? `${9_000_000 + id}`
        : undefined,
      daysAgo(i + 1),
      i % 3 === 1 ? WABA_B : WABA_A,
    ),
  });
});

/** New templates get the next free id (after every seeded one). */
let nextId = Math.max(...templates.keys()) + 1;

const toListItem = (t: StoredTemplate): WaTemplateListItem => ({
  id: String(t.detail.id),
  template_name: t.detail.template_name,
  status: [t.status],
  created_on: t.detail.created_on,
  updated_on: t.detail.updated_on,
  category: t.detail.request.category,
  language: t.detail.request.language,
  quality_rating: t.quality,
  data: { reason: t.reason, web_template_type: t.detail.template_type },
  meta_template_id: t.detail.meta_template_id,
});

const sortValue = (
  item: WaTemplateListItem,
  column: WaTemplateListRequest["sort_by_column"],
): string => {
  if (column === "status") return item.status[0] ?? "";
  if (column === "quality_rating") return item.quality_rating ?? "";
  return String(item[column] ?? "");
};

/** Same nested shape the create request stores, so edit mode reads it like the real response. */
const storeMeta = (meta: WaMetaTemplate): WaMetaTemplate =>
  JSON.parse(JSON.stringify(meta)) as WaMetaTemplate;

export const waTemplateMockDb = {
  /** Meta sync: reports how many templates the WABA has (nothing changes in demo mode). */
  sync(wabaId: string): WaSyncResponse {
    const count = [...templates.values()].filter(
      (t) => t.detail.bot_id === wabaId,
    ).length;
    return {
      success: true,
      message: T.syncDone,
      synced_count: count,
      errors: [],
    };
  },

  list(req: WaTemplateListRequest): WaTemplateListResponse {
    let items = [...templates.values()]
      .filter((t) => t.detail.bot_id === req.bot_id)
      .map(toListItem);
    if (req.template_name)
      items = items.filter((i) =>
        i.template_name
          .toLowerCase()
          .includes(req.template_name!.toLowerCase()),
      );
    if (req.language) items = items.filter((i) => i.language === req.language);
    if (req.category) items = items.filter((i) => i.category === req.category);
    if (req.quality_rating)
      items = items.filter((i) =>
        (i.quality_rating ?? "")
          .toLowerCase()
          .includes(req.quality_rating!.toLowerCase()),
      );
    if (req.status?.length)
      items = items.filter((i) => req.status!.includes(i.status[0]));
    items.sort(
      (a, b) =>
        sortValue(a, req.sort_by_column).localeCompare(
          sortValue(b, req.sort_by_column),
        ) * (req.is_asc ? 1 : -1),
    );
    const start = (req.page_no - 1) * req.limit;
    return {
      page_details: {
        pageNo: req.page_no,
        limit: req.limit,
        total_count: items.length,
      },
      data: items.slice(start, start + req.limit),
    };
  },

  /** Every template of a WABA with its status (campaign template list). */
  forBot(
    botId: string,
  ): Array<{ detail: WaTemplateDetail; status: WaTemplateStatus }> {
    return [...templates.values()]
      .filter((t) => t.detail.bot_id === botId)
      .map((t) => ({ detail: t.detail, status: t.status }));
  },

  get(id: number): WaTemplateDetail {
    const found = templates.get(id);
    if (!found) return mockError(404, T.notFound(id));
    return { ...found.detail, template_status: found.status };
  },

  create(body: WaCreateRequest) {
    const id = nextId++;
    const now = new Date().toISOString();
    templates.set(id, {
      status: "PENDING",
      quality: null,
      detail: {
        ...makeDetail(
          id,
          body.template_type,
          storeMeta(body.meta),
          undefined,
          now,
        ),
        bot_id: body.bot_id,
      },
    });
    return {
      success: true,
      status_code: 200,
      id,
      status: "PENDING",
      category: body.meta.category,
      name: body.template_name,
      message: T.created,
    };
  },

  update(body: WaUpdateRequest) {
    const found = [...templates.values()].find(
      (t) =>
        t.detail.meta_template_id === body.template_id ||
        String(t.detail.id) === body.template_id,
    );
    if (!found) return mockError(404, T.notFound(body.template_id));
    found.detail = {
      ...found.detail,
      request: storeMeta(body.meta),
      template_type: body.template_type,
      updated_on: new Date().toISOString(),
      data: { web_template_type: body.template_type },
    };
    found.status = "PENDING";
    found.reason = undefined;
    return {
      success: true,
      status_code: 200,
      id: found.detail.id,
      category: body.meta.category,
      name: body.template_name,
      message: T.updated,
    };
  },

  remove(id: number) {
    const found = templates.get(id);
    if (!found) return mockError(404, T.notFound(id));
    if (found.usedInCampaigns)
      return mockError(400, T.usedInCampaigns, {
        active_campaigns: [{ id: 1 }, { id: 2 }],
      });
    templates.delete(id);
    return { success: true, message: T.deleted };
  },
};
