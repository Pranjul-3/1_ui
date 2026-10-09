import { WA_SAMPLE_TEXT as S } from "@/shared/config/constants";
import type { WaCategory } from "@/shared/api/wa-template";
import {
  createDraft,
  makeButton,
  type WaDraft,
  type WaTemplateType,
} from "@/entities/wa-template";

/** A filled-in example of a category / type for the setup-step preview. */
export function sampleDraft(
  category: WaCategory,
  type: WaTemplateType,
): WaDraft {
  const draft = createDraft(category, type);
  switch (type) {
    case "Custom":
      return category === "MARKETING"
        ? {
            ...draft,
            header: { ...draft.header, format: "IMAGE" },
            body: S.custom.body,
            footer: S.custom.footer,
            bodyExamples: { "1": S.custom.example },
            buttons: [
              makeButton("URL", { text: S.custom.visit }),
              makeButton("QUICK_REPLY", { text: S.custom.quickReply }),
            ],
            buttonsFirst: "CTA",
          }
        : {
            ...draft,
            body: S.utilityCustom.body,
            footer: S.utilityCustom.footer,
            bodyExamples: { "1": S.utilityCustom.example },
            buttons: [
              makeButton("QUICK_REPLY", { text: S.utilityCustom.quickReply }),
            ],
            buttonsFirst: "QR",
          };
    case "Flows":
      return {
        ...draft,
        body: S.flows.body,
        buttons: [makeButton("FLOW", { text: S.flows.button })],
      };
    case "Order Details":
      return {
        ...draft,
        header: {
          ...draft.header,
          format: "TEXT",
          text: S.orderDetails.header,
        },
        body: S.orderDetails.body,
        bodyExamples: { "1": S.orderDetails.example },
      };
    case "Order Status":
      return {
        ...draft,
        body: S.orderStatus.body,
        footer: S.orderStatus.footer,
      };
    case "Limited-Time Offer":
      return {
        ...draft,
        header: { ...draft.header, format: "IMAGE" },
        body: S.lto.body,
        bodyExamples: { "1": S.lto.example },
        lto: { text: S.lto.offer, hasExpiration: true },
        buttons: [
          makeButton("COPY_CODE", { copyCode: S.lto.code }),
          makeButton("URL", { text: S.lto.visit }),
        ],
        buttonsFirst: "CTA",
      };
    case "Catalog":
      return { ...draft, body: S.catalog.body };
    case "Carousel":
      return {
        ...draft,
        body: S.carousel.body,
        carousel: {
          ...draft.carousel,
          cards: draft.carousel.cards.map((card, i) => ({
            ...card,
            body: S.carousel.cards[i] ?? "",
            buttons: [
              makeButton("QUICK_REPLY", { text: S.carousel.more }),
              makeButton("URL", { text: S.carousel.shop }),
            ],
          })),
        },
      };
    case "One-time Passcode":
      return {
        ...draft,
        otp: { ...draft.otp, delivery: "copy-code", expirationEnabled: true },
      };
  }
}
