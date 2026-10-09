import type { WaCategory } from "@/shared/api/wa-template";
import type {
  WaAddableButtonType,
  WaHeaderFormat,
  WaMediaFormat,
  WaTemplateType,
} from "../model/types";

// Every number here is the same as warcs-ui (Validation.ts, MediaUpload.tsx, ButtonSection.tsx, types.ts).

export const WA_LIMITS = {
  name: 512,
  headerText: 60,
  body: 1024,
  footer: 60,
  buttonText: 40,
  url: 2000,
  /** Meta keeps 15 characters of an offer code (warcs trims to 15 when sending). */
  copyCode: 15,
  phoneDigits: { min: 8, max: 15 },
  phoneInput: 20,
  headerVariables: 1,
  bodyVariables: 10,
  ltoText: 16,
  otpButtonText: 25,
  packageName: 224,
  signatureHash: 11,
  maxApps: 5,
  codeExpiration: { min: 1, max: 90, default: 10 },
  maxButtons: 10,
  /** Carousel (warcs media-card-carousel-setup / button-section-wrapper). */
  carouselMinCards: 2,
  carouselMaxCards: 10,
  cardBody: 160,
  cardButtonText: 25,
  cardMaxButtons: 2,
  productCardMaxButtons: 1,
  /** Buttons shown under the bubble before "See all options". */
  previewVisibleButtons: 2,
} as const;

/** Max of each button type (LTO allows exactly one Copy code + one URL). */
export const WA_BUTTON_MAX: Record<WaAddableButtonType, number> = {
  QUICK_REPLY: 10,
  URL: 2,
  PHONE_NUMBER: 1,
  FLOW: 1,
  COPY_CODE: 1,
  SHARE_CONTACT_INFO: 1,
};

export interface WaMediaRule {
  accept: string[];
  maxBytes: number;
  maxLabel: string;
}

const MB = 1024 * 1024;
export const WA_MEDIA_RULES: Record<WaMediaFormat, WaMediaRule> = {
  IMAGE: {
    accept: ["image/jpeg", "image/png", "image/jpg"],
    maxBytes: 5 * MB,
    maxLabel: "5",
  },
  VIDEO: { accept: ["video/mp4"], maxBytes: 16 * MB, maxLabel: "16" },
  GIF: { accept: ["video/mp4"], maxBytes: 3.5 * MB, maxLabel: "3.5" },
  DOCUMENT: {
    accept: ["application/pdf"],
    maxBytes: 100 * MB,
    maxLabel: "100",
  },
};

export const WA_MEDIA_FORMATS: WaMediaFormat[] = [
  "IMAGE",
  "VIDEO",
  "GIF",
  "DOCUMENT",
];
export const isMediaFormat = (
  format: WaHeaderFormat,
): format is WaMediaFormat => (WA_MEDIA_FORMATS as string[]).includes(format);

/** Message validity period (seconds) per category. The default is not sent (warcs shouldIncludeTTL). */
export const WA_TTL_RULES: Record<
  WaCategory,
  { min: number; max: number; default: number }
> = {
  AUTHENTICATION: { min: 30, max: 900, default: 600 },
  UTILITY: { min: 30, max: 43200, default: 600 },
  MARKETING: { min: 43200, max: 2592000, default: 43200 },
};

/** Types per category, in the setup-page order. */
export const WA_TYPES_BY_CATEGORY: Record<WaCategory, WaTemplateType[]> = {
  MARKETING: [
    "Custom",
    "Catalog",
    "Flows",
    "Order Details",
    "Limited-Time Offer",
    "Carousel",
  ],
  UTILITY: ["Custom", "Flows", "Order Status", "Order Details"],
  AUTHENTICATION: ["One-time Passcode"],
};

/** Not built yet (phase 2): shown disabled on the setup page. */
export const WA_TYPES_COMING_SOON: WaTemplateType[] = [];

export const WA_CATEGORIES: WaCategory[] = [
  "MARKETING",
  "UTILITY",
  "AUTHENTICATION",
];

const ALL_HEADER_FORMATS: WaHeaderFormat[] = [
  "NONE",
  "TEXT",
  "IMAGE",
  "VIDEO",
  "GIF",
  "DOCUMENT",
  "LOCATION",
];

/** warcs WhatsAppContent filteredHeaderOptions; GIF only for Marketing on an MM Lite WABA. */
export function headerFormatsFor(
  category: WaCategory,
  type: WaTemplateType,
  isMmLite: boolean,
): WaHeaderFormat[] {
  const gifAllowed =
    category === "MARKETING" && isMmLite && type !== "Limited-Time Offer";
  const withGif = (list: WaHeaderFormat[]) =>
    list.filter((f) => f !== "GIF" || gifAllowed);
  if (type === "Order Details")
    return withGif(["NONE", "TEXT", "IMAGE", "GIF"]);
  if (type === "Flows")
    return withGif(ALL_HEADER_FORMATS.filter((f) => f !== "LOCATION"));
  if (type === "Limited-Time Offer") return ["NONE", "IMAGE", "VIDEO"];
  return withGif(ALL_HEADER_FORMATS);
}

/** Which editor sections a type shows (warcs renderEditContent). */
export function sectionsFor(
  category: WaCategory,
  type: WaTemplateType,
  isMmLite: boolean,
) {
  const isAuth = category === "AUTHENTICATION";
  const isCarousel = type === "Carousel";
  return {
    content: !isAuth,
    // Catalog shows its own header per format; carousel has none (cards have media).
    header:
      !isAuth && type !== "Order Status" && type !== "Catalog" && !isCarousel,
    footer: !isAuth && type !== "Limited-Time Offer" && !isCarousel,
    lto: type === "Limited-Time Offer",
    buttons:
      !isAuth &&
      type !== "Order Status" &&
      type !== "Order Details" &&
      type !== "Catalog" &&
      !isCarousel,
    fixedOrderButton: type === "Order Details",
    catalog: type === "Catalog",
    carousel: isCarousel,
    auth: isAuth,
    // Marketing "Custom" only offers TTL on MM Lite WABAs; every other type always does.
    ttl: !(category === "MARKETING" && type === "Custom") || isMmLite,
  };
}
