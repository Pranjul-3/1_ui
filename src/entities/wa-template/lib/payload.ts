import type {
  WaComponentExample,
  WaCreateRequest,
  WaMetaButton,
  WaMetaComponent,
  WaMetaTemplate,
  WaUpdateRequest,
} from "@/shared/api/wa-template";
import { WA_LIMITS, WA_TTL_RULES, isMediaFormat } from "../config/rules";
import type { WaButton, WaCarouselCard, WaDraft } from "../model/types";
import { phoneDigits } from "./validation";
import { variablesIn } from "./variables";

/*
 * Builds the exact request warcs-ui sends:
 *   1. toStateComponents  = warcs Redux `components` (upper-case types, raw examples)
 *   2. prepare            = warcs prepareMetaTemplatePayload (button ordering + URL flags)
 *   3. create / update    = warcs createMetaTemplate / updateWhatsAppTemplate transforms
 * Keys are added in the same order, and undefined keys are dropped (as JSON.stringify does).
 */

/** Drops undefined keys, keeping key order. */
function compact<T extends object>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  ) as T;
}

const OTP_TYPE = {
  "zero-tap": "ZERO_TAP",
  "one-tap": "ONE_TAP",
  "copy-code": "COPY_CODE",
} as const;

/* ---------- 1. warcs Redux components ---------- */

function stateButton(b: WaButton): WaMetaButton {
  switch (b.type) {
    case "URL":
      return compact({
        type: "URL",
        text: b.text,
        url: b.url,
        urlType: b.urlType,
        example: b.urlType === "static" ? undefined : [b.sampleUrl],
      });
    case "PHONE_NUMBER":
      return {
        type: "PHONE_NUMBER",
        text: b.text,
        phone_number: b.phoneNumber,
      };
    case "FLOW":
      return compact({
        type: "FLOW",
        text: b.text,
        flow_id: b.flowId,
        flow_action: b.flowAction,
        navigate_screen:
          b.flowAction === "navigate" ? b.navigateScreen : undefined,
        icon: b.flowIcon ?? undefined,
      });
    case "COPY_CODE":
      return { type: "COPY_CODE", example: b.copyCode };
    default:
      return { type: b.type, text: b.text };
  }
}

function otpButton(draft: WaDraft): WaMetaButton {
  const { otp } = draft;
  const otpType = OTP_TYPE[otp.delivery];
  if (otpType === "COPY_CODE")
    return { type: "OTP", text: otp.copyCodeText, otp_type: otpType };
  return compact({
    type: "OTP",
    text: otp.copyCodeText,
    otp_type: otpType,
    autofill_text: otp.autofillText,
    zero_tap_terms_accepted:
      otpType === "ZERO_TAP" ? otp.zeroTapAccepted : undefined,
    supported_apps: otp.apps
      .filter((a) => a.packageName.trim() && a.signatureHash.trim())
      .map((a) => ({
        package_name: a.packageName.trim(),
        signature_hash: a.signatureHash.trim(),
      })),
  });
}

function headerExample(draft: WaDraft): WaComponentExample | undefined {
  const { header } = draft;
  if (isMediaFormat(header.format))
    return header.handle ? { header_handle: [header.handle] } : undefined;
  if (header.format !== "TEXT") return undefined;
  const names = variablesIn(header.text, draft.parameterFormat);
  if (!names.length) return undefined;
  return draft.parameterFormat === "NAMED"
    ? {
        header_text_named_params: names.map((n) => ({
          param_name: n,
          example: draft.headerExamples[n] ?? "",
        })),
      }
    : { header_text: names.map((n) => draft.headerExamples[n] ?? "") };
}

function examplesFor(
  text: string,
  examples: Record<string, string>,
  draft: WaDraft,
): WaComponentExample | undefined {
  const names = variablesIn(text, draft.parameterFormat);
  if (!names.length) return undefined;
  return draft.parameterFormat === "NAMED"
    ? {
        body_text_named_params: names.map((n) => ({
          param_name: n,
          example: examples[n] ?? "",
        })),
      }
    : { body_text: [names.map((n) => examples[n] ?? "")] };
}

const bodyExample = (draft: WaDraft) =>
  examplesFor(draft.body, draft.bodyExamples, draft);

/** A carousel card as warcs keeps it (addCarousel): header handle list, body example, buttons. */
function stateCard(
  card: WaCarouselCard,
  draft: WaDraft,
): { components: WaMetaComponent[] } {
  if (draft.carousel.kind === "product") {
    return {
      components: [
        { type: "HEADER", format: "product" },
        { type: "BUTTONS", buttons: card.buttons.map(stateButton) },
      ],
    };
  }
  const isNamed = draft.parameterFormat === "NAMED";
  return {
    components: [
      {
        type: "HEADER",
        format: card.headerFormat,
        example: { header_handle: card.handle ? [card.handle] : [] },
      },
      {
        type: "BODY",
        text: card.body,
        example:
          examplesFor(card.body, card.bodyExamples, draft) ??
          (isNamed ? { body_text_named_params: [] } : { body_text: [[]] }),
      },
      { type: "BUTTONS", buttons: card.buttons.map(stateButton) },
    ],
  };
}

export function toStateComponents(draft: WaDraft): WaMetaComponent[] {
  const isAuth = draft.category === "AUTHENTICATION";
  const components: WaMetaComponent[] = [];

  if (isAuth) {
    components.push(
      compact({
        type: "BODY",
        add_security_recommendation:
          draft.otp.securityRecommendation || undefined,
      }),
    );
    if (draft.otp.expirationEnabled)
      components.push({
        type: "FOOTER",
        code_expiration_minutes: draft.otp.expirationMinutes,
      });
    components.push({ type: "BUTTONS", buttons: [otpButton(draft)] });
    return components;
  }

  if (draft.templateType === "Carousel") {
    components.push(
      compact({ type: "BODY", text: draft.body, example: bodyExample(draft) }),
    );
    components.push({
      type: "CAROUSEL",
      cards: draft.carousel.cards.map((card) => stateCard(card, draft)),
    });
    return components;
  }

  const { header } = draft;
  // Catalog: no header (catalog), text header (multi-product) or the product (single-product).
  if (draft.templateType === "Catalog") {
    if (draft.catalogFormat === "single-product")
      components.push({ type: "HEADER", format: "product" });
    if (draft.catalogFormat === "multi-product") {
      components.push(
        compact({
          type: "HEADER",
          format: "TEXT",
          text: header.text || undefined,
          example: headerExample({
            ...draft,
            header: { ...header, format: "TEXT" },
          }),
        }),
      );
    }
  } else if (
    draft.templateType !== "Order Status" &&
    header.format !== "NONE"
  ) {
    components.push(
      compact({
        type: "HEADER",
        format: header.format,
        text: header.format === "TEXT" && header.text ? header.text : undefined,
        example: headerExample(draft),
      }),
    );
  }
  if (draft.templateType === "Limited-Time Offer") {
    components.push({
      type: "LIMITED_TIME_OFFER",
      limited_time_offer: {
        text: draft.lto.text,
        has_expiration: draft.lto.hasExpiration,
      },
    });
  }
  components.push(
    compact({ type: "BODY", text: draft.body, example: bodyExample(draft) }),
  );
  if (draft.templateType !== "Limited-Time Offer" && draft.footer.trim())
    components.push({ type: "FOOTER", text: draft.footer });
  if (draft.templateType !== "Order Status" && draft.buttons.length) {
    components.push({
      type: "BUTTONS",
      buttons: draft.buttons.map(stateButton),
    });
  }
  return components;
}

/* ---------- 2. warcs prepareMetaTemplatePayload ---------- */

function orderButtons(
  buttons: WaMetaButton[],
  first: WaDraft["buttonsFirst"],
): WaMetaButton[] {
  const qr = buttons.filter((b) => b.type === "QUICK_REPLY");
  const cta = buttons.filter((b) => b.type !== "QUICK_REPLY");
  return first === "CTA"
    ? [...cta, ...qr]
    : first === "QR"
      ? [...qr, ...cta]
      : buttons;
}

function prepareButton(button: WaMetaButton): WaMetaButton {
  const base: WaMetaButton = compact({
    type: button.type,
    text: button.text,
    url: button.url,
    example: button.example,
    urlType: button.urlType,
    otp_type: button.otp_type,
    autofill_text: button.autofill_text,
    phone_number: button.phone_number,
    flow_action: button.flow_action,
    navigate_screen: button.navigate_screen,
    flow_id: button.flow_id,
    icon: button.icon,
  });
  if (button.type === "URL" && button.url) {
    if (button.urlType === "tracking")
      Object.assign(base, { is_url_tracking: true, get_location: true });
    else if (button.urlType === "dynamic")
      Object.assign(base, { get_location: true });
  }
  if (button.otp_type === "ZERO_TAP" || button.otp_type === "ONE_TAP") {
    return compact({
      ...base,
      zero_tap_terms_accepted: button.zero_tap_terms_accepted,
      supported_apps: button.supported_apps ?? [],
    });
  }
  return base;
}

function prepareComponents(draft: WaDraft): WaMetaComponent[] {
  return toStateComponents(draft).map((c) =>
    compact({
      type: c.type,
      format: c.format,
      text: c.text,
      example: c.example,
      buttons: c.buttons?.length
        ? orderButtons(c.buttons, draft.buttonsFirst).map(prepareButton)
        : undefined,
      limited_time_offer: c.limited_time_offer,
      cards: c.cards,
      add_security_recommendation: c.add_security_recommendation,
      code_expiration_minutes: c.code_expiration_minutes,
    }),
  );
}

/** warcs shouldIncludeTTL: only when on, valid, and different from the category default. */
function ttlSeconds(draft: WaDraft): number | undefined {
  if (!draft.ttl.enabled) return undefined;
  const seconds = Number(draft.ttl.seconds);
  if (!draft.ttl.seconds.trim() || Number.isNaN(seconds)) return undefined;
  return seconds === WA_TTL_RULES[draft.category].default ? undefined : seconds;
}

function baseMeta(
  draft: WaDraft,
  components: WaMetaComponent[],
): WaMetaTemplate {
  return compact({
    name: draft.name,
    language: draft.language,
    category: draft.category,
    sub_category:
      draft.category === "UTILITY" && draft.templateType === "Order Status"
        ? ("ORDER_STATUS" as const)
        : undefined,
    parameter_format:
      draft.parameterFormat === "NAMED" ? ("NAMED" as const) : undefined,
    components,
    message_send_ttl_seconds: ttlSeconds(draft),
  });
}

/* ---------- 3. warcs normalizeButton (create + update) ---------- */

const FLOW_ICONS = ["DOCUMENT", "PROMOTION", "REVIEW"];

export function normalizeButton(button: WaMetaButton): WaMetaButton {
  const btn: WaMetaButton = { ...button, type: button.type.toLowerCase() };
  if (btn.type === "share_contact_info")
    return { type: "REQUEST_CONTACT_INFO" };
  if (btn.icon !== undefined) {
    const upper = btn.icon.toUpperCase();
    if (FLOW_ICONS.includes(upper)) btn.icon = upper;
    else if (upper === "DEFAULT") delete btn.icon;
  }
  if (btn.type === "copy_code") {
    delete btn.text;
    let code = Array.isArray(btn.example)
      ? btn.example[0] || "250FF"
      : btn.example;
    if (typeof code === "string" && code.length > WA_LIMITS.copyCode)
      code = code.slice(0, WA_LIMITS.copyCode);
    btn.example = code || "SAMPLE";
  }
  if (btn.type === "phone_number" && btn.phone_number)
    btn.phone_number = phoneDigits(btn.phone_number);
  if (btn.url) {
    if (btn.urlType === "dynamic") {
      const current = btn.url.trim();
      btn.url = current.endsWith("/") ? `${current}{{1}}` : `${current}/{{1}}`;
      if (Array.isArray(btn.example))
        btn.example = btn.example.filter((ex) => ex && ex.trim() !== "");
      else if (typeof btn.example === "string" && btn.example)
        btn.example = [btn.example];
      if (Array.isArray(btn.example) && btn.example.length === 0)
        delete btn.example;
      btn.get_location = true;
    } else if (btn.urlType === "tracking") {
      if (typeof btn.example === "string" && btn.example)
        btn.example = [btn.example];
      btn.is_url_tracking = true;
      btn.get_location = true;
    } else {
      delete btn.example;
    }
    delete btn.urlType;
  } else if (btn.type !== "copy_code") {
    delete btn.example;
  }
  if (Array.isArray(btn.example) && btn.example.length === 0)
    delete btn.example;
  return btn;
}

/* ---------- create (warcs createMetaTemplate) ---------- */

const NAMED_VAR = /{{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*}}/g;
const namedVars = (text: string) => [
  ...new Set([...text.matchAll(NAMED_VAR)].map((m) => m[1])),
];
const maxPositional = (text: string) =>
  Math.max(
    0,
    ...[...text.matchAll(/{{\s*(\d+)\s*}}/g)].map((m) => Number(m[1])),
  );

function createComponent(
  c: WaMetaComponent,
  isNamed: boolean,
): WaMetaComponent {
  const t: WaMetaComponent = { ...c, type: c.type.toLowerCase() };
  if (c.type === "HEADER")
    return { ...t, ...(c.format ? { format: c.format.toLowerCase() } : {}) };
  if (c.type === "BODY") {
    const text = c.text ?? "";
    if (isNamed && namedVars(text).length) {
      const existing = new Map(
        (c.example?.body_text_named_params ?? []).map((p) => [
          p.param_name,
          p.example,
        ]),
      );
      return {
        ...t,
        example: {
          body_text_named_params: namedVars(text).map((v) => ({
            param_name: v,
            example: existing.get(v) || "",
          })),
        },
      };
    }
    if (/{{\s*\w+\s*}}/.test(text)) {
      const max = maxPositional(text);
      const row = c.example?.body_text?.[0];
      if (Array.isArray(row) && row.length >= max)
        return { ...t, example: { body_text: [row] } };
      return {
        ...t,
        example: {
          body_text: [
            Array.from(
              { length: Math.max(1, max) },
              (_, i) => `EXAMPLE${i + 1}`,
            ),
          ],
        },
      };
    }
    const clone = { ...t };
    delete clone.example;
    return clone;
  }
  if (c.type === "BUTTONS" && c.buttons)
    return { ...t, buttons: c.buttons.map(normalizeButton) };
  return t;
}

/* ---------- carousel create (warcs buildMediaCarouselComponents) ---------- */

/** warcs buildBodyExample: real examples, or EXAMPLE placeholders when a row is short. */
function carouselBodyExample(
  text: string | undefined,
  existing: WaComponentExample | undefined,
  isNamed: boolean,
): WaComponentExample | undefined {
  if (!text) return undefined;
  if (isNamed) {
    const vars = namedVars(text);
    if (!vars.length)
      return existing?.body_text_named_params?.length
        ? { body_text_named_params: existing.body_text_named_params }
        : undefined;
    const map = new Map(
      (existing?.body_text_named_params ?? []).map((p) => [
        p.param_name,
        p.example,
      ]),
    );
    return {
      body_text_named_params: vars.map((v) => ({
        param_name: v,
        example: map.get(v) || "EXAMPLE",
      })),
    };
  }
  if (/{{\s*\w+\s*}}/.test(text)) {
    const max = maxPositional(text);
    const row = existing?.body_text?.[0];
    if (Array.isArray(row) && row.length >= max) return { body_text: [row] };
    return {
      body_text: [
        Array.from(
          { length: Math.max(1, max) },
          (_, i) => row?.[i] || `EXAMPLE${i + 1}`,
        ),
      ],
    };
  }
  const first = existing?.body_text?.[0];
  return Array.isArray(first) && first.length > 0
    ? { body_text: existing?.body_text }
    : undefined;
}

/** warcs carousel cleanBtn. */
function carouselButton(b: WaMetaButton): WaMetaButton {
  const clean: WaMetaButton = { type: b.type.toLowerCase(), text: b.text };
  if (b.url) {
    if (b.urlType === "dynamic") {
      const current = b.url.trim();
      clean.url = current.endsWith("/")
        ? `${current}{{1}}`
        : `${current}/{{1}}`;
      const examples = Array.isArray(b.example)
        ? b.example.filter((ex) => ex && ex.trim() !== "")
        : [];
      if (examples.length) clean.example = examples;
      clean.get_location = true;
    } else if (b.urlType === "tracking") {
      clean.url = b.url;
      if (Array.isArray(b.example) && b.example.length)
        clean.example = b.example;
      else if (typeof b.example === "string" && b.example)
        clean.example = [b.example];
      clean.is_url_tracking = true;
      clean.get_location = true;
    } else {
      clean.url = b.url;
    }
  }
  if (clean.type === "phone_number" && b.phone_number)
    clean.phone_number = phoneDigits(b.phone_number);
  if (b.icon && FLOW_ICONS.includes(b.icon.toUpperCase()))
    clean.icon = b.icon.toUpperCase();
  return clean;
}

function carouselComponents(
  prepared: WaMetaComponent[],
  isNamed: boolean,
): WaMetaComponent[] {
  const body = prepared.find((c) => c.type === "BODY");
  const carousel = prepared.find((c) => c.type === "CAROUSEL");
  const out: WaMetaComponent[] = [];
  if (body)
    out.push(
      compact({
        type: "body",
        text: body.text,
        example: carouselBodyExample(body.text, body.example, isNamed),
      }),
    );
  out.push({
    type: "carousel",
    cards: (carousel?.cards ?? []).map((card) => ({
      components: card.components.map((cc): WaMetaComponent => {
        const t = cc.type.toLowerCase();
        if (t === "header") {
          return {
            type: "header",
            format: (cc.format ?? "").toLowerCase(),
            ...(cc.example?.header_handle?.length
              ? { example: { header_handle: cc.example.header_handle } }
              : {}),
          };
        }
        if (t === "buttons")
          return {
            type: "buttons",
            buttons: (cc.buttons ?? []).map(carouselButton),
          };
        return compact({
          type: "body",
          text: cc.text,
          example: carouselBodyExample(cc.text, cc.example, isNamed),
        });
      }),
    })),
  });
  return out;
}

export interface WaRequestContext {
  botId: string;
  tucId: string;
  updateBy: string;
}

/** POST templates/wa "data". */
export function buildCreateRequest(
  draft: WaDraft,
  ctx: WaRequestContext,
): WaCreateRequest {
  const isNamed = draft.parameterFormat === "NAMED";
  const prepared = prepareComponents(draft);
  const components =
    draft.templateType === "Carousel"
      ? carouselComponents(prepared, isNamed)
      : prepared.map((c) => createComponent(c, isNamed));
  const meta = baseMeta(draft, components);
  return compact({
    meta,
    tuc_id: ctx.tucId || undefined,
    update_by: ctx.updateBy,
    template_type: draft.templateType,
    template_name: draft.name,
    bot_id: ctx.botId,
  });
}

/** PUT templates/wa "data" (only buttons are normalised, as in warcs). */
export function buildUpdateRequest(
  draft: WaDraft,
  ctx: WaRequestContext,
  templateId: string,
): WaUpdateRequest {
  // Only buttons are normalised (top-level and inside carousel cards), as in warcs.
  const components = prepareComponents(draft).map((c) => {
    if (c.type === "BUTTONS" && c.buttons)
      return { ...c, buttons: c.buttons.map(normalizeButton) };
    if (c.type === "CAROUSEL" && c.cards) {
      return {
        ...c,
        cards: c.cards.map((card) => ({
          components: card.components.map((cc) =>
            cc.type === "BUTTONS" && cc.buttons
              ? {
                  ...cc,
                  type: "buttons",
                  buttons: cc.buttons.map(normalizeButton),
                }
              : cc,
          ),
        })),
      };
    }
    return c;
  });
  return compact({
    meta: baseMeta(draft, components),
    bot_id: ctx.botId,
    tuc_id: ctx.tucId || undefined,
    update_by: ctx.updateBy,
    template_type: draft.templateType,
    template_name: draft.name,
    template_id: templateId,
  });
}
