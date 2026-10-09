import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import type { WaCategory } from "@/shared/api/wa-template";
import { WA_LIMITS, WA_TTL_RULES } from "../config/rules";
import type {
  WaButton,
  WaButtonType,
  WaCarouselCard,
  WaCarouselKind,
  WaCatalogFormat,
  WaDraft,
  WaTemplateType,
} from "./types";

let nextButtonId = 0;
export const newButtonId = () => `wa-btn-${++nextButtonId}`;

/** A button with every field present (unused ones stay empty). */
export function makeButton(
  type: WaButtonType,
  patch: Partial<WaButton> = {},
): WaButton {
  const defaults = T.defaultButtonText as Partial<Record<WaButtonType, string>>;
  return {
    id: newButtonId(),
    type,
    text: defaults[type] ?? "",
    url: "",
    urlType: "static",
    sampleUrl: "",
    phoneNumber: "",
    flowId: "",
    flowAction: "navigate",
    navigateScreen: "",
    flowIcon: null,
    copyCode: "",
    ...patch,
  };
}

let nextCardId = 0;

/** A new carousel card (warcs default card: Image header + Quick reply + Visit website; product: View). */
export function makeCard(kind: WaCarouselKind): WaCarouselCard {
  return {
    id: `wa-card-${++nextCardId}`,
    headerFormat: "IMAGE",
    handle: "",
    previewUrl: "",
    fileName: "",
    body: "",
    bodyExamples: {},
    buttons:
      kind === "product"
        ? [makeButton("SPM")]
        : [makeButton("QUICK_REPLY"), makeButton("URL")],
  };
}

export const defaultCards = (kind: WaCarouselKind) =>
  Array.from({ length: WA_LIMITS.carouselMinCards }, () => makeCard(kind));

/** The fixed button of each catalog format (warcs WhatsAppCatalogSetup). */
export const catalogButtonFor = (format: WaCatalogFormat): WaButton =>
  makeButton(
    format === "catalog"
      ? "CATALOG"
      : format === "multi-product"
        ? "MPM"
        : "SPM",
  );

/** Buttons a type starts with (warcs auto-adds them: Flows, LTO, Order Details). */
export function defaultButtonsFor(type: WaTemplateType): WaButton[] {
  switch (type) {
    case "Flows":
      return [makeButton("FLOW")];
    case "Limited-Time Offer":
      return [makeButton("COPY_CODE"), makeButton("URL")];
    case "Order Details":
      return [makeButton("ORDER_DETAILS")];
    case "Catalog":
      return [catalogButtonFor("catalog")];
    default:
      return [];
  }
}

/** A fresh template for a category + type. */
export function createDraft(
  category: WaCategory,
  templateType: WaTemplateType,
): WaDraft {
  const buttons = defaultButtonsFor(templateType);
  const isAuth = category === "AUTHENTICATION";
  return {
    name: "",
    language: "en",
    category,
    templateType,
    parameterFormat: "POSITIONAL",
    header: {
      format: "NONE",
      text: "",
      handle: "",
      previewUrl: "",
      fileName: "",
    },
    body: "",
    footer: "",
    headerExamples: {},
    bodyExamples: {},
    buttons,
    buttonsFirst: buttons.length
      ? buttons[0].type === "QUICK_REPLY"
        ? "QR"
        : "CTA"
      : null,
    lto: { text: T.ltoDefaultText, hasExpiration: true },
    otp: {
      delivery: "zero-tap",
      copyCodeText: T.defaultCopyCode,
      autofillText: T.defaultAutofill,
      zeroTapAccepted: true,
      apps: [{ packageName: "", signatureHash: "" }],
      securityRecommendation: true,
      expirationEnabled: false,
      expirationMinutes: WA_LIMITS.codeExpiration.default,
    },
    // Authentication starts with TTL on at its default (warcs setCategory).
    ttl: { enabled: isAuth, seconds: String(WA_TTL_RULES[category].default) },
    catalogFormat: "catalog",
    carousel: {
      kind: "media",
      cards: templateType === "Carousel" ? defaultCards("media") : [],
    },
  };
}
