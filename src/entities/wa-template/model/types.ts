import type { WaCategory } from "@/shared/api/wa-template";

export type WaTemplateType =
  | "Custom"
  | "Catalog"
  | "Flows"
  | "Order Details"
  | "Order Status"
  | "Limited-Time Offer"
  | "Carousel"
  | "One-time Passcode";

export type WaParameterFormat = "POSITIONAL" | "NAMED";
export type WaHeaderFormat =
  "NONE" | "TEXT" | "IMAGE" | "VIDEO" | "GIF" | "DOCUMENT" | "LOCATION";
export type WaMediaFormat = "IMAGE" | "VIDEO" | "GIF" | "DOCUMENT";
export type WaButtonType =
  | "QUICK_REPLY"
  | "URL"
  | "PHONE_NUMBER"
  | "FLOW"
  | "COPY_CODE"
  | "SHARE_CONTACT_INFO"
  | "OTP"
  | "ORDER_DETAILS"
  | "CATALOG"
  | "MPM"
  | "SPM";
/** Buttons the user can add from the "Add button" menu. */
export type WaAddableButtonType = Exclude<
  WaButtonType,
  "OTP" | "ORDER_DETAILS" | "CATALOG" | "MPM" | "SPM"
>;
/** Buttons a carousel card can have (media: quick reply / URL / phone; product: View (SPM) / URL). */
export type WaCardButtonType = "QUICK_REPLY" | "URL" | "PHONE_NUMBER" | "SPM";
export type WaCatalogFormat = "catalog" | "multi-product" | "single-product";
export type WaCarouselKind = "media" | "product";
export type WaCardHeaderFormat = "IMAGE" | "VIDEO" | "GIF";
export type WaUrlType = "static" | "dynamic" | "tracking";
export type WaFlowAction = "navigate" | "data_exchange";
export type WaFlowIcon = "DOCUMENT" | "PROMOTION" | "REVIEW";
export type WaOtpDelivery = "zero-tap" | "one-tap" | "copy-code";
export type WaButtonsFirst = "QR" | "CTA" | null;

export interface WaButton {
  /** UI key only (never sent). */
  id: string;
  type: WaButtonType;
  text: string;
  /** URL: base URL (dynamic: without the {{1}}; tracking: domain/{{1}}). */
  url: string;
  urlType: WaUrlType;
  /** URL dynamic / tracking: the sample URL (warcs example[0]). */
  sampleUrl: string;
  /** "+<code><number>" while editing; digits only on the wire. */
  phoneNumber: string;
  flowId: string;
  flowAction: WaFlowAction;
  navigateScreen: string;
  flowIcon: WaFlowIcon | null;
  /** COPY_CODE: the code customers copy. */
  copyCode: string;
}

export interface WaApp {
  packageName: string;
  signatureHash: string;
}

export interface WaHeaderDraft {
  format: WaHeaderFormat;
  text: string;
  /** Media handle returned by meta_media_handler (the example sent to Meta). */
  handle: string;
  /** Local preview of the uploaded media (blob URL) and its name. */
  previewUrl: string;
  fileName: string;
}

export interface WaOtpDraft {
  delivery: WaOtpDelivery;
  copyCodeText: string;
  autofillText: string;
  zeroTapAccepted: boolean;
  apps: WaApp[];
  securityRecommendation: boolean;
  expirationEnabled: boolean;
  expirationMinutes: number;
}

/** One carousel card (media cards: header media + body + buttons; product cards: product header + one button). */
export interface WaCarouselCard {
  id: string;
  headerFormat: WaCardHeaderFormat;
  handle: string;
  previewUrl: string;
  fileName: string;
  body: string;
  bodyExamples: Record<string, string>;
  buttons: WaButton[];
}

export interface WaDraft {
  name: string;
  language: string;
  category: WaCategory;
  templateType: WaTemplateType;
  parameterFormat: WaParameterFormat;
  header: WaHeaderDraft;
  body: string;
  footer: string;
  /** Variable → example, e.g. { "1": "Asha" } or { first_name: "Asha" }; one map for header + body. */
  headerExamples: Record<string, string>;
  bodyExamples: Record<string, string>;
  buttons: WaButton[];
  /** Which button group shows first (warcs buttonsFirstSection). */
  buttonsFirst: WaButtonsFirst;
  lto: { text: string; hasExpiration: boolean };
  otp: WaOtpDraft;
  ttl: { enabled: boolean; seconds: string };
  /** Catalog type: which message format. */
  catalogFormat: WaCatalogFormat;
  /** Carousel type: media or product cards (2–10). */
  carousel: { kind: WaCarouselKind; cards: WaCarouselCard[] };
}
