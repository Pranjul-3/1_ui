import type { WaCategory } from "@/shared/api/wa-template";
import { WA_BUTTON_MAX, WA_LIMITS, type WaAddableButtonType, type WaButton, type WaTemplateType } from "@/entities/wa-template";

// warcs ButtonSection / ButtonOptions rules for the "Add button" menu.

export const QUICK_REPLY_OPTIONS: WaAddableButtonType[] = ["QUICK_REPLY"];
const CTA_OPTIONS: WaAddableButtonType[] = ["URL", "PHONE_NUMBER", "FLOW", "COPY_CODE", "SHARE_CONTACT_INFO"];

/** Call-to-action types offered for a category / type (Utility has no Copy code; LTO: Copy code + URL first). */
export function ctaOptionsFor(category: WaCategory, type: WaTemplateType): WaAddableButtonType[] {
  let options = CTA_OPTIONS;
  if (category === "UTILITY") options = options.filter((o) => o !== "COPY_CODE");
  if (type === "Limited-Time Offer") options = ["COPY_CODE", "URL", ...options.filter((o) => o !== "COPY_CODE" && o !== "URL")];
  return options;
}

/** Types the user can't add right now. */
export function disabledButtonTypes(buttons: WaButton[], type: WaTemplateType): WaAddableButtonType[] {
  const count = (t: WaAddableButtonType) => buttons.filter((b) => b.type === t).length;
  const all: WaAddableButtonType[] = [...QUICK_REPLY_OPTIONS, ...CTA_OPTIONS];
  if (type === "Limited-Time Offer") return all.filter((t) => t !== "URL" && t !== "COPY_CODE" ? true : count(t) >= 1);
  const disabled = all.filter((t) => count(t) >= WA_BUTTON_MAX[t]);
  // Share Contact Info must be the only button.
  if (buttons.length > 0 && !disabled.includes("SHARE_CONTACT_INFO")) disabled.push("SHARE_CONTACT_INFO");
  return disabled;
}

/** Why "Add button" is off, or null when it can be used. */
export function addButtonBlocked(buttons: WaButton[]): "max" | "contactInfo" | null {
  if (buttons.length >= WA_LIMITS.maxButtons) return "max";
  if (buttons.some((b) => b.type === "SHARE_CONTACT_INFO")) return "contactInfo";
  return null;
}
