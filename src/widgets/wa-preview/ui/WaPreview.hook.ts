import { useEffect, useMemo, useState } from "react";
import { WA_EDITOR_TEXT, WA_PREVIEW_TEXT as P } from "@/shared/config/constants";
import { orderedButtons } from "../lib/previewModel";
import { toPreviewButton, type PreviewButton } from "./parts/Buttons";
import type { WaPreviewProps, WaPreviewScreen } from "./WaPreview.types";

const CLOCK_REFRESH_MS = 30_000;

/** What the bubble shows for the draft's category / type. */
export function useWaPreview({ draft, defaultScreen = "chat" }: WaPreviewProps) {
  const [screen, setScreen] = useState<WaPreviewScreen>(defaultScreen);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), CLOCK_REFRESH_MS);
    return () => window.clearInterval(id);
  }, []);

  const isAuth = draft.category === "AUTHENTICATION";

  const buttons = useMemo<PreviewButton[]>(() => {
    if (!isAuth) return orderedButtons(draft).map(toPreviewButton);
    // Zero-tap sends the code without a button (warcs filters it out of the preview).
    if (draft.otp.delivery === "zero-tap") return [];
    const label = draft.otp.delivery === "one-tap" ? draft.otp.autofillText || WA_EDITOR_TEXT.defaultAutofill : draft.otp.copyCodeText || WA_EDITOR_TEXT.defaultCopyCode;
    return [{ key: "otp", label, icon: null }];
  }, [draft, isAuth]);

  const authBody = [P.authBody(P.sampleCode), draft.otp.securityRecommendation ? WA_EDITOR_TEXT.securityRecommendationText : ""].filter(Boolean).join(" ");

  return {
    isAuth,
    isLto: draft.templateType === "Limited-Time Offer",
    isOrderDetails: draft.templateType === "Order Details",
    isCarousel: draft.templateType === "Carousel",
    catalogFormat: draft.templateType === "Catalog" ? draft.catalogFormat : null,
    showHeader:
      !isAuth &&
      !["Order Status", "Carousel"].includes(draft.templateType) &&
      (draft.templateType !== "Catalog" || draft.catalogFormat === "multi-product") &&
      draft.header.format !== "NONE",
    body: isAuth ? authBody : draft.body,
    footer: isAuth ? (draft.otp.expirationEnabled ? P.authExpires(draft.otp.expirationMinutes) : "") : ["Limited-Time Offer", "Carousel"].includes(draft.templateType) ? "" : draft.footer,
    // Carousel buttons live on the cards.
    buttons: draft.templateType === "Carousel" ? [] : buttons,
    time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    date: now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }),
    screen,
    setScreen,
  };
}
