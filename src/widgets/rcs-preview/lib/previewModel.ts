import { RCS_PREVIEW_TEXT as P } from "@/shared/config/constants";
import type { RcsCard, RcsRichTemplateData } from "@/shared/api/rcs-template";
import { mediaKindOfName, type MediaKind } from "@/entities/rcs-template";

export type PreviewScreen = "lock" | "chat";

/** "Hi [name]" → [{ text: "Hi " }, { text: "[name]", variable: true }] so variables can be highlighted. */
export function splitVariables(text: string): Array<{ text: string; variable: boolean }> {
  return text
    .split(/(\[[^\]]+\])/)
    .filter(Boolean)
    .map((part) => ({ text: part, variable: /^\[[^\]]+\]$/.test(part) }));
}

export interface PreviewMedia {
  url: string;
  kind: MediaKind;
  /** Poster for videos. */
  thumbnailUrl?: string;
  name: string;
}

export function cardMedia(card: RcsCard): PreviewMedia | null {
  const url = card.mediaUrl || "";
  const name = card.fileName || url;
  if (!url && !name) return null;
  return { url, kind: mediaKindOfName(name || url), thumbnailUrl: card.thumbnailUrl || undefined, name };
}

/** What a notification shows: body text and an optional image. */
export function notificationSummary(data: RcsRichTemplateData): { body: string; imageUrl?: string } {
  switch (data.type) {
    case "text_message":
      return { body: data.textMessageContent || P.emptyMessage };
    case "rich_card": {
      const card = data.standAlone;
      const media = cardMedia(card);
      return {
        body: [card.cardTitle, card.cardDescription].filter(Boolean).join(" · ") || P.emptyMessage,
        imageUrl: media?.kind === "image" ? media.url : media?.thumbnailUrl,
      };
    }
    case "carousel": {
      const first = data.carouselList[0];
      const media = first ? cardMedia(first) : null;
      return {
        body: [first?.cardTitle, first?.cardDescription].filter(Boolean).join(" · ") || P.emptyMessage,
        imageUrl: media?.kind === "image" ? media.url : media?.thumbnailUrl,
      };
    }
  }
}

export const initialOf = (name: string) => name.trim().charAt(0).toUpperCase() || "R";
