import type { WaButton, WaDraft } from "@/entities/wa-template";

/** Buttons in display order (warcs buttonsFirstSection). */
export function orderedButtons(draft: WaDraft): WaButton[] {
  const qr = draft.buttons.filter((b) => b.type === "QUICK_REPLY");
  const cta = draft.buttons.filter((b) => b.type !== "QUICK_REPLY");
  return draft.buttonsFirst === "CTA" ? [...cta, ...qr] : draft.buttonsFirst === "QR" ? [...qr, ...cta] : draft.buttons;
}

/** Where a button goes when tapped in the preview (URL / phone only). */
export function buttonTarget(b: WaButton): { href: string; newTab: boolean } | null {
  if (b.type === "URL") {
    const href = b.urlType === "static" ? b.url : b.sampleUrl || b.url.replace(/\{\{[^}]*\}\}/, "");
    return /^https?:\/\//i.test(href) ? { href, newTab: true } : null;
  }
  if (b.type === "PHONE_NUMBER") {
    const digits = b.phoneNumber.replace(/[^\d+]/g, "");
    return digits.length > 1 ? { href: `tel:${digits}`, newTab: false } : null;
  }
  return null;
}
