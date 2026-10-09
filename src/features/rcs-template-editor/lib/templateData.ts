// Immutable helpers for editing rich_template_data.
import type {
  RcsCard,
  RcsRichTemplateData,
  RcsSuggestion,
} from "@/shared/api/rcs-template";
import {
  getCarouselRule,
  getStandaloneRule,
  type MediaRule,
} from "@/entities/rcs-template";

/** A place a file can go. Cards are indexed (stand-alone card = 0). */
export type MediaSlot =
  { kind: "cardMedia"; card: number } | { kind: "cardThumbnail"; card: number };

export const slotKey = (slot: MediaSlot) => `${slot.kind}:${slot.card}`;

export function cardsOf(data: RcsRichTemplateData): RcsCard[] {
  if (data.type === "rich_card") return [data.standAlone];
  if (data.type === "carousel") return data.carouselList;
  return [];
}

export function updateCard(
  data: RcsRichTemplateData,
  index: number,
  patch: Partial<RcsCard>,
): RcsRichTemplateData {
  if (data.type === "rich_card")
    return { ...data, standAlone: { ...data.standAlone, ...patch } };
  if (data.type === "carousel")
    return {
      ...data,
      carouselList: data.carouselList.map((card, i) =>
        i === index ? { ...card, ...patch } : card,
      ),
    };
  return data;
}

/** Ratio / size rule for card media in the current layout. */
export function cardRule(data: RcsRichTemplateData): MediaRule | null {
  if (data.type === "rich_card")
    return getStandaloneRule(data.orientation, data.height);
  if (data.type === "carousel") return getCarouselRule(data.width, data.height);
  return null;
}

/** File name + URL stored for a slot. */
export function readSlot(
  data: RcsRichTemplateData,
  slot: MediaSlot,
): { fileName: string; url: string } {
  const card = cardsOf(data)[slot.card];
  if (!card) return { fileName: "", url: "" };
  return slot.kind === "cardMedia"
    ? { fileName: card.fileName ?? "", url: card.mediaUrl ?? "" }
    : { fileName: card.thumbnailFileName ?? "", url: card.thumbnailUrl ?? "" };
}

export function writeSlot(
  data: RcsRichTemplateData,
  slot: MediaSlot,
  value: { fileName: string; url: string },
): RcsRichTemplateData {
  return updateCard(
    data,
    slot.card,
    slot.kind === "cardMedia"
      ? { fileName: value.fileName, mediaUrl: value.url }
      : { thumbnailFileName: value.fileName, thumbnailUrl: value.url },
  );
}

/* ---------------- suggestions ---------------- */

/** "message" for text messages, "card<n>" (1-based) for cards. */
export type SuggestionScope = "message" | `card${number}`;

export const cardScope = (index: number): SuggestionScope => `card${index + 1}`;

export function readSuggestions(
  data: RcsRichTemplateData,
  scope: SuggestionScope,
): RcsSuggestion[] {
  if (scope === "message")
    return data.type === "text_message" ? data.suggestions : [];
  return cardsOf(data)[Number(scope.slice(4)) - 1]?.suggestions ?? [];
}

export function writeSuggestions(
  data: RcsRichTemplateData,
  scope: SuggestionScope,
  suggestions: RcsSuggestion[],
): RcsRichTemplateData {
  if (scope === "message") {
    return data.type === "text_message" ? { ...data, suggestions } : data;
  }
  return updateCard(data, Number(scope.slice(4)) - 1, { suggestions });
}

/** warcs buildFullUrl: "<domain>/[<variable>]". */
export const buildFullUrl = (domain?: string, variable?: string) =>
  domain && variable?.trim()
    ? `${domain.trim()}${domain.trim().endsWith("/") ? "" : "/"}[${variable.trim()}]`
    : "";

/**
 * Dynamic Link Tracking buttons without a domain get the first one (warcs picks it once the domains load).
 * Applied when the draft is read, so nothing is written back while the domains arrive.
 */
export function withDefaultDomain(
  data: RcsRichTemplateData,
  domain: string | undefined,
): RcsRichTemplateData {
  if (!domain) return data;
  let changed = false;
  const fill = (list: RcsSuggestion[]) =>
    list.map((s) => {
      if (s.suggestionType !== "url_button_with_tracking" || s.domain) return s;
      changed = true;
      return { ...s, domain, fullUrl: buildFullUrl(domain, s.variableName) };
    });
  const next: RcsRichTemplateData =
    data.type === "text_message"
      ? { ...data, suggestions: fill(data.suggestions) }
      : data.type === "rich_card"
        ? {
            ...data,
            standAlone: {
              ...data.standAlone,
              suggestions: fill(data.standAlone.suggestions ?? []),
            },
          }
        : data.type === "carousel"
          ? {
              ...data,
              carouselList: data.carouselList.map((card) => ({
                ...card,
                suggestions: fill(card.suggestions ?? []),
              })),
            }
          : data;
  return changed ? next : data;
}
