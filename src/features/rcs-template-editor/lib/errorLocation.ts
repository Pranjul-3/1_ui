import type { RcsTemplateType } from "@/shared/api/rcs-template";

export type ErrorSection = "sender" | "template" | "content" | "suggestions";

export interface ErrorLocation {
  key: string;
  section: ErrorSection;
  /** 1-based carousel card number (carousel only). */
  card?: number;
}

const SECTION_ORDER: Record<ErrorSection, number> = {
  sender: 0,
  template: 1,
  content: 2,
  suggestions: 3,
};

/** Which form section (and carousel card) an error key belongs to. */
export function locateError(key: string, type: RcsTemplateType): ErrorLocation {
  const cardOf = (n: number) => (type === "carousel" ? n : undefined);
  if (key === "senderProfile" || key === "messageType" || key === "provider")
    return { key, section: "sender" };
  if (key === "templateName") return { key, section: "template" };

  const suggestion = /^suggestions\.(?:card(\d+)|message)\./.exec(key);
  if (suggestion)
    return {
      key,
      section: "suggestions",
      card: suggestion[1] ? cardOf(Number(suggestion[1])) : undefined,
    };

  const cardField = /^card(\d+)(?:_|\.)/.exec(key);
  if (cardField)
    return { key, section: "content", card: cardOf(Number(cardField[1])) };

  const slot = /^card(?:Media|Thumbnail):(\d+)$/.exec(key);
  if (slot)
    return { key, section: "content", card: cardOf(Number(slot[1]) + 1) };

  return { key, section: "content" };
}

/** Sort key: sender, template, then card by card (content before suggestions), then form order. */
const rankOf = (l: ErrorLocation, order: number): number[] =>
  l.section === "sender" || l.section === "template"
    ? [SECTION_ORDER[l.section], 0, 0, order]
    : [2, l.card ?? 0, SECTION_ORDER[l.section], order];

const compare = (a: number[], b: number[]) => {
  const i = a.findIndex((v, j) => v !== b[j]);
  return i === -1 ? 0 : a[i] - b[i];
};

/** The one error to report now; fixing it and submitting again reports the next one. */
export function firstErrorLocation(
  keys: string[],
  type: RcsTemplateType,
): ErrorLocation | null {
  const ranked = keys.map((key, order) => {
    const location = locateError(key, type);
    return { location, rank: rankOf(location, order) };
  });
  ranked.sort((a, b) => compare(a.rank, b.rank));
  return ranked[0]?.location ?? null;
}
