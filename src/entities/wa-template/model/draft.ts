import { WA_EDITOR_TEXT as T } from "@/shared/config/constants";
import type { WaCategory } from "@/shared/api/wa-template";
import { WA_LIMITS, WA_TTL_RULES } from "../config/rules";
import type { WaButton, WaButtonType, WaDraft, WaTemplateType } from "./types";

let nextButtonId = 0;
export const newButtonId = () => `wa-btn-${++nextButtonId}`;

/** A button with every field present (unused ones stay empty). */
export function makeButton(type: WaButtonType, patch: Partial<WaButton> = {}): WaButton {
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

/** Buttons a type starts with (warcs auto-adds them: Flows, LTO, Order Details). */
export function defaultButtonsFor(type: WaTemplateType): WaButton[] {
  switch (type) {
    case "Flows":
      return [makeButton("FLOW")];
    case "Limited-Time Offer":
      return [makeButton("COPY_CODE"), makeButton("URL")];
    case "Order Details":
      return [makeButton("ORDER_DETAILS")];
    default:
      return [];
  }
}

/** A fresh template for a category + type. */
export function createDraft(category: WaCategory, templateType: WaTemplateType): WaDraft {
  const buttons = defaultButtonsFor(templateType);
  const isAuth = category === "AUTHENTICATION";
  return {
    name: "",
    language: "en",
    category,
    templateType,
    parameterFormat: "POSITIONAL",
    header: { format: "NONE", text: "", handle: "", previewUrl: "", fileName: "" },
    body: "",
    footer: "",
    headerExamples: {},
    bodyExamples: {},
    buttons,
    buttonsFirst: buttons.length ? (buttons[0].type === "QUICK_REPLY" ? "QR" : "CTA") : null,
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
  };
}
