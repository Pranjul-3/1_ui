import type {
  WaMetaButton,
  WaMetaComponent,
  WaTemplateDetail,
} from "@/shared/api/wa-template";
import { WA_LIMITS } from "../config/rules";
import { createDraft, makeButton, makeCard } from "../model/draft";
import type {
  WaButton,
  WaButtonType,
  WaCardHeaderFormat,
  WaCarouselCard,
  WaCatalogFormat,
  WaDraft,
  WaFlowIcon,
  WaHeaderFormat,
  WaOtpDelivery,
  WaTemplateType,
} from "../model/types";

// warcs whatsAppTemplateMapper + templateTypeAnalyzer: stored template → editor draft.

const lower = (s: string | undefined) => (s ?? "").toLowerCase();
const upper = (s: string | undefined) => (s ?? "").toUpperCase();

const TYPE_LABELS: Record<string, WaTemplateType> = {
  custom: "Custom",
  catalog: "Catalog",
  flows: "Flows",
  "order details": "Order Details",
  "limited time offer": "Limited-Time Offer",
  carousel: "Carousel",
  "order status": "Order Status",
  "one time passcode": "One-time Passcode",
  otp: "One-time Passcode",
  lto: "Limited-Time Offer",
};

const labelOf = (value: string | undefined): WaTemplateType | null =>
  value?.trim()
    ? (TYPE_LABELS[
        value.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ")
      ] ?? null)
    : null;

/** warcs inferWebTemplateType (used when the backend has no web_template_type). */
export function inferTemplateType(detail: WaTemplateDetail): WaTemplateType {
  const components = detail.request?.components ?? [];
  if (detail.request?.category === "AUTHENTICATION") return "One-time Passcode";
  if (
    components.some(
      (c) => lower(c.type) === "limited_time_offer" || c.limited_time_offer,
    )
  )
    return "Limited-Time Offer";
  if (components.some((c) => lower(c.type) === "carousel")) return "Carousel";
  const buttons =
    components.find((c) => lower(c.type) === "buttons")?.buttons ?? [];
  if (buttons.some((b) => lower(b.type) === "flow" || !!b.flow_id))
    return "Flows";
  if (buttons.some((b) => lower(b.type) === "order_details"))
    return "Order Details";
  if (buttons.some((b) => ["catalog", "mpm", "spm"].includes(lower(b.type))))
    return "Catalog";
  if (detail.request?.category === "UTILITY") {
    const body = lower(components.find((c) => lower(c.type) === "body")?.text);
    if (
      /(shipped|shipping|delivered|delivery|tracking|track|out for delivery|dispatched)/.test(
        body,
      )
    )
      return "Order Status";
  }
  return "Custom";
}

export function templateTypeOf(detail: WaTemplateDetail): WaTemplateType {
  return (
    labelOf(detail.data?.web_template_type) ??
    labelOf(detail.template_type) ??
    inferTemplateType(detail)
  );
}

const find = (components: WaMetaComponent[], type: string) =>
  components.find((c) => lower(c.type) === type);
const codeOf = (example: WaMetaButton["example"]) =>
  Array.isArray(example) ? (example[0] ?? "") : (example ?? "");

function toButton(b: WaMetaButton): WaButton | null {
  const raw = upper(b.type);
  const type = (
    raw === "REQUEST_CONTACT_INFO" ? "SHARE_CONTACT_INFO" : raw
  ) as WaButtonType;
  const known: WaButtonType[] = [
    "QUICK_REPLY",
    "URL",
    "PHONE_NUMBER",
    "FLOW",
    "COPY_CODE",
    "SHARE_CONTACT_INFO",
    "ORDER_DETAILS",
    "CATALOG",
    "MPM",
    "SPM",
  ];
  if (!known.includes(type)) return null;
  const patch: Partial<WaButton> = { text: b.text ?? makeButton(type).text };
  if (type === "URL") {
    const tracking = b.get_location === true && b.is_url_tracking === true;
    const urlType = tracking
      ? "tracking"
      : b.get_location === true
        ? "dynamic"
        : "static";
    patch.urlType = urlType;
    // Dynamic URLs are stored as base/{{1}}; the editor shows only the base.
    patch.url =
      urlType === "dynamic"
        ? (b.url ?? "").replace(/\/?\{\{\s*1\s*\}\}\s*$/, "")
        : (b.url ?? "");
    patch.sampleUrl = Array.isArray(b.example) ? (b.example[0] ?? "") : "";
  }
  if (type === "PHONE_NUMBER")
    patch.phoneNumber = b.phone_number
      ? `+${b.phone_number.replace(/\D/g, "")}`
      : "";
  if (type === "FLOW") {
    patch.flowId = b.flow_id ?? "";
    patch.flowAction =
      lower(b.flow_action) === "data_exchange" ? "data_exchange" : "navigate";
    patch.navigateScreen = b.navigate_screen ?? "";
    const icon = upper(b.icon);
    patch.flowIcon = ["DOCUMENT", "PROMOTION", "REVIEW"].includes(icon)
      ? (icon as WaFlowIcon)
      : null;
  }
  if (type === "COPY_CODE") patch.copyCode = codeOf(b.example);
  return makeButton(type, patch);
}

/** OTP settings, also read from Meta's one-tap / zero-tap URL when the backend stored that (warcs mapper). */
function otpFromButton(
  b: WaMetaButton | undefined,
  draft: WaDraft,
): WaDraft["otp"] {
  const otp = { ...draft.otp };
  if (!b) return otp;
  let otpType = upper(b.otp_type);
  let autofill = b.autofill_text;
  let apps = (b.supported_apps ?? []).filter(
    (a) => a.package_name && a.signature_hash,
  );
  const url = Array.isArray(b.example) ? b.example[0] : b.url;
  if (url) {
    const param = (name: string) =>
      new RegExp(`[?&]${name}=([^&#]+)`, "i").exec(url)?.[1];
    const urlType = upper(param("otp_type"));
    if (urlType === "ZERO_TAP" || urlType === "ONE_TAP") otpType = urlType;
    autofill =
      autofill ??
      (param("cta_display_name")
        ? decodeURIComponent(param("cta_display_name") as string)
        : undefined);
    if (!apps.length) {
      const pkgs = decodeURIComponent(param("package_name") ?? "")
        .split(",")
        .filter(Boolean);
      const hashes = decodeURIComponent(param("signature_hash") ?? "")
        .split(",")
        .filter(Boolean);
      apps = pkgs
        .slice(0, hashes.length)
        .map((p, i) => ({
          package_name: p.trim(),
          signature_hash: hashes[i].trim(),
        }));
    }
  }
  const delivery: WaOtpDelivery =
    otpType === "ZERO_TAP"
      ? "zero-tap"
      : otpType === "ONE_TAP"
        ? "one-tap"
        : "copy-code";
  return {
    ...otp,
    delivery,
    copyCodeText: b.text || otp.copyCodeText,
    autofillText: autofill || otp.autofillText,
    zeroTapAccepted:
      b.zero_tap_terms_accepted === undefined
        ? delivery === "zero-tap"
        : String(b.zero_tap_terms_accepted) === "true",
    apps: apps.length
      ? apps.map((a) => ({
          packageName: a.package_name,
          signatureHash: a.signature_hash,
        }))
      : otp.apps,
  };
}

/** Examples keyed by variable, from either positional arrays or named params. */
function examplesOf(
  names: string[],
  positional: string[] | undefined,
  named: { param_name: string; example: string }[] | undefined,
) {
  const map: Record<string, string> = {};
  names.forEach((name, i) => {
    map[name] =
      named?.find((p) => p.param_name === name)?.example ??
      positional?.[i] ??
      positional?.[Number(name) - 1] ??
      "";
  });
  return map;
}

/** Carousel cards back into the editor (warcs mapper CAROUSEL branch). */
function cardsFrom(
  component: WaMetaComponent | undefined,
  names: (text: string) => string[],
): { kind: "media" | "product"; cards: WaCarouselCard[] } {
  const cards = component?.cards ?? [];
  const isProduct = cards.some((card) =>
    card.components.some(
      (c) => lower(c.type) === "header" && lower(c.format) === "product",
    ),
  );
  const kind = isProduct ? "product" : "media";
  return {
    kind,
    cards: cards.map((card) => {
      const header = card.components.find((c) => lower(c.type) === "header");
      const body = card.components.find((c) => lower(c.type) === "body");
      const buttons = (
        card.components.find((c) => lower(c.type) === "buttons")?.buttons ?? []
      )
        .map(toButton)
        .filter((b): b is WaButton => !!b);
      const text = body?.text ?? "";
      const format = upper(header?.format);
      return {
        ...makeCard(kind),
        headerFormat: (["IMAGE", "VIDEO", "GIF"].includes(format)
          ? format
          : "IMAGE") as WaCardHeaderFormat,
        handle: header?.example?.header_handle?.[0] ?? "",
        body: text,
        bodyExamples: examplesOf(
          names(text),
          body?.example?.body_text?.[0],
          body?.example?.body_text_named_params,
        ),
        buttons: buttons.length ? buttons : makeCard(kind).buttons,
      };
    }),
  };
}

export function draftFromDetail(detail: WaTemplateDetail): WaDraft {
  const req = detail.request;
  const category = req?.category ?? "MARKETING";
  const templateType = templateTypeOf(detail);
  const draft = createDraft(category, templateType);
  const components = req?.components ?? [];
  const isNamed = req?.parameter_format === "NAMED";
  const format = isNamed ? "NAMED" : "POSITIONAL";
  const names = (text: string) => [
    ...new Set(
      [...text.matchAll(isNamed ? /{{([a-zA-Z0-9_]+)}}/g : /{{(\d+)}}/g)].map(
        (m) => m[1],
      ),
    ),
  ];

  const result: WaDraft = {
    ...draft,
    name: detail.template_name || req?.name || "",
    language: req?.language || detail.language || draft.language,
    parameterFormat: format,
    buttons: [],
    buttonsFirst: null,
  };

  if (typeof req?.message_send_ttl_seconds === "number")
    result.ttl = {
      enabled: true,
      seconds: String(req.message_send_ttl_seconds),
    };

  if (category === "AUTHENTICATION") {
    const body = find(components, "body");
    const footer = find(components, "footer");
    const otpButton = find(components, "buttons")?.buttons?.[0];
    result.otp = {
      ...otpFromButton(otpButton, draft),
      securityRecommendation: body?.add_security_recommendation === true,
      expirationEnabled: typeof footer?.code_expiration_minutes === "number",
      expirationMinutes:
        footer?.code_expiration_minutes ?? WA_LIMITS.codeExpiration.default,
    };
    return result;
  }

  const header = find(components, "header");
  if (header) {
    const headerFormat = upper(header.format) as WaHeaderFormat;
    const text = header.text ?? "";
    result.header = {
      format: headerFormat,
      text,
      handle: header.example?.header_handle?.[0] ?? "",
      previewUrl: "",
      fileName: "",
    };
    result.headerExamples = examplesOf(
      names(text),
      header.example?.header_text,
      header.example?.header_text_named_params,
    );
  }
  const body = find(components, "body");
  result.body = body?.text ?? "";
  result.bodyExamples = examplesOf(
    names(result.body),
    body?.example?.body_text?.[0],
    body?.example?.body_text_named_params,
  );
  result.footer = find(components, "footer")?.text ?? "";

  if (templateType === "Carousel")
    result.carousel = cardsFrom(find(components, "carousel"), names);

  const lto = find(components, "limited_time_offer")?.limited_time_offer;
  if (lto) result.lto = { text: lto.text, hasExpiration: lto.has_expiration };

  const buttons = (find(components, "buttons")?.buttons ?? [])
    .map(toButton)
    .filter((b): b is WaButton => !!b);
  result.buttons = buttons.length ? buttons : draft.buttons;
  if (templateType === "Catalog") {
    const types = buttons.map((b) => b.type);
    const format: WaCatalogFormat = types.includes("SPM")
      ? "single-product"
      : types.includes("MPM")
        ? "multi-product"
        : "catalog";
    result.catalogFormat = format;
    // The catalog header lives in the format, not in the generic header picker.
    if (format !== "multi-product")
      result.header = { ...result.header, format: "NONE", text: "" };
  }
  if (buttons.length)
    result.buttonsFirst =
      upper(buttons[0].type) === "QUICK_REPLY" ? "QR" : "CTA";
  return result;
}
