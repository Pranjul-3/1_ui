import type { CampaignVariableSlot } from "@/shared/api/campaign";
import type { CampaignDraftVariable } from "@/shared/slices";

// What a template variable needs, how they group, and when one is filled (warcs FlowBuilderMapping rules).

export type VariableKind = "text" | "media" | "url";
export type MediaKind = "IMAGE" | "VIDEO" | "GIF" | "DOCUMENT";

const MEDIA_KINDS: MediaKind[] = ["IMAGE", "VIDEO", "GIF", "DOCUMENT"];

export const mediaKindOf = (slot: CampaignVariableSlot): MediaKind | null => {
  const type = (slot.parameterType ?? "").toUpperCase();
  return MEDIA_KINDS.find((k) => k === type) ?? null;
};

/** Media: IMAGE / VIDEO / GIF / DOCUMENT. URL: parameterType or componentType "url". Anything else: text. */
export function variableKind(slot: CampaignVariableSlot): VariableKind {
  if (mediaKindOf(slot)) return "media";
  const param = (slot.parameterType ?? "").toLowerCase();
  const component = (slot.componentType ?? "").toLowerCase();
  return param === "url" || component === "url" ? "url" : "text";
}

/** File types the upload picker accepts per media kind (warcs getAcceptedFileTypes). */
export const MEDIA_ACCEPT: Record<MediaKind, string[]> = {
  IMAGE: ["image/*"],
  VIDEO: ["video/*"],
  GIF: ["video/*", "image/gif"],
  DOCUMENT: [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx"],
};

/** warcs: GIFs up to 3.5 MB. */
export const GIF_MAX_BYTES = 3.5 * 1024 * 1024;

export const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

/** Where the variable sits: header, body, a button, a carousel card, or anything else. */
export type VariableGroup = {
  key: string;
  part: "header" | "body" | "button" | "card" | "other";
  card?: number;
};

export function groupOf(slot: CampaignVariableSlot): VariableGroup {
  const component = (slot.componentType ?? "").toLowerCase();
  if (typeof slot.cardIndex === "number" && slot.cardIndex > 0)
    return {
      key: `card-${slot.cardIndex}`,
      part: "card",
      card: slot.cardIndex + 1,
    };
  if (component.includes("header")) return { key: "header", part: "header" };
  if (
    component.includes("button") ||
    component.includes("suggestion") ||
    component === "url"
  )
    return { key: "button", part: "button" };
  if (
    component.includes("body") ||
    component.includes("standalone") ||
    component.includes("text")
  )
    return { key: "body", part: "body" };
  return { key: "other", part: "other" };
}

/** One named variable of the template with its place in `draft.variables`. */
export interface VariableItem {
  index: number;
  slot: CampaignVariableSlot;
  name: string;
  kind: VariableKind;
  media: MediaKind | null;
  group: VariableGroup;
}

export const variableItems = (slots: CampaignVariableSlot[]): VariableItem[] =>
  slots.flatMap((slot, index) =>
    slot.variable
      ? [
          {
            index,
            slot,
            name: slot.variable,
            kind: variableKind(slot),
            media: mediaKindOf(slot),
            group: groupOf(slot),
          },
        ]
      : [],
  );

const GROUP_ORDER: VariableGroup["part"][] = [
  "header",
  "body",
  "button",
  "card",
  "other",
];

/** Items grouped in template order: header, body, buttons, cards (by number), other. */
export function groupVariables(
  items: VariableItem[],
): Array<{ group: VariableGroup; items: VariableItem[] }> {
  const groups = new Map<
    string,
    { group: VariableGroup; items: VariableItem[] }
  >();
  items.forEach((item) => {
    const entry = groups.get(item.group.key) ?? {
      group: item.group,
      items: [],
    };
    entry.items.push(item);
    groups.set(item.group.key, entry);
  });
  return [...groups.values()].sort(
    (a, b) =>
      GROUP_ORDER.indexOf(a.group.part) - GROUP_ORDER.indexOf(b.group.part) ||
      (a.group.card ?? 0) - (b.group.card ?? 0),
  );
}

/** Filled: a column picked, or text / URL entered (and a valid http(s) URL for media and link variables). */
export function isVariableFilled(
  item: VariableItem,
  variable: CampaignDraftVariable | undefined,
  canUseColumns: boolean,
): boolean {
  if (!variable) return false;
  if (variable.mode === "column")
    return canUseColumns && variable.column !== null;
  const value = variable.value.trim();
  if (!value) return false;
  return item.kind === "text" || isHttpUrl(value);
}

/** Static value that is not a valid URL where one is needed. */
export const hasBadUrl = (
  item: VariableItem,
  variable: CampaignDraftVariable | undefined,
) =>
  !!variable &&
  variable.mode === "static" &&
  item.kind !== "text" &&
  variable.value.trim() !== "" &&
  !isHttpUrl(variable.value);
