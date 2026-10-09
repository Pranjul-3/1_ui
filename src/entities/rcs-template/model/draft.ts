import type {
  RcsCard,
  RcsRichTemplateData,
  RcsSuggestion,
  RcsTemplateDetail,
  RcsTemplateType,
} from "@/shared/api/rcs-template";
import { RCS_LIMITS } from "../config/limits";

/**
 * Editor state. `data` uses the API shape directly (so the payload builder needs no mapping);
 * media slots hold blob: URLs for local uploads, whose files live in `uploads`.
 */
export interface RcsTemplateDraft {
  data: RcsRichTemplateData;
  /** New files, referenced from `data` by file name. */
  uploads: File[];
  /** File names already stored on the server (edit mode). */
  storedFiles: string[];
}

export const emptyCard = (): RcsCard => ({
  cardTitle: "",
  cardDescription: "",
  suggestions: [],
});

export const newSuggestion = (): RcsSuggestion => ({
  suggestionType: "reply",
  displayText: "",
  postback: "",
});

/** Fresh content for a template type (warcs createInitialState). */
export function createTemplateData(
  type: RcsTemplateType,
  name: string,
): RcsRichTemplateData {
  switch (type) {
    case "text_message":
      return {
        name,
        type,
        textMessageContent: "",
        suggestions: [],
        templateState: "Create",
      };
    case "rich_card":
      return {
        name,
        type,
        orientation: "VERTICAL",
        height: "SHORT_HEIGHT",
        standAlone: emptyCard(),
        templateState: "Create",
      };
    case "carousel":
      return {
        name,
        type,
        height: "SHORT_HEIGHT",
        width: "MEDIUM_WIDTH",
        carouselList: Array.from(
          { length: RCS_LIMITS.carouselMinCards },
          emptyCard,
        ),
        templateState: "Create",
      };
  }
}

export const createDraft = (
  type: RcsTemplateType = "text_message",
): RcsTemplateDraft => ({
  data: createTemplateData(type, ""),
  uploads: [],
  storedFiles: [],
});

/** Edit mode: the template is rebuilt from the request payload (like warcs). */
export const draftFromDetail = (
  detail: RcsTemplateDetail,
): RcsTemplateDraft => ({
  data: { ...detail.request.rich_template_data, name: detail.template_name },
  uploads: [],
  storedFiles: detail.request.multimedia_files ?? [],
});

/** Every file name the content currently references, in slot order. */
export function referencedFileNames(data: RcsRichTemplateData): string[] {
  const cardNames = (card: RcsCard) => [card.fileName, card.thumbnailFileName];
  const names =
    data.type === "rich_card"
      ? cardNames(data.standAlone)
      : data.type === "carousel"
        ? data.carouselList.flatMap(cardNames)
        : [];
  return names.filter((name): name is string => !!name);
}

/** multimedia_files for the payload: new uploads as File, previously stored names as string. */
export function draftMultimedia(draft: RcsTemplateDraft): Array<File | string> {
  return referencedFileNames(draft.data).flatMap(
    (name): Array<File | string> => {
      const upload = draft.uploads.find((file) => file.name === name);
      if (upload) return [upload];
      return draft.storedFiles.includes(name) ? [name] : [];
    },
  );
}

/** Suggestions of the whole template, with where they live (for validation keys). */
export function suggestionGroups(
  data: RcsRichTemplateData,
): Array<{ scope: string; suggestions: RcsSuggestion[] }> {
  switch (data.type) {
    case "rich_card":
      return [{ scope: "card1", suggestions: data.standAlone.suggestions }];
    case "carousel":
      return data.carouselList.map((card, i) => ({
        scope: `card${i + 1}`,
        suggestions: card.suggestions,
      }));
    default:
      return [{ scope: "message", suggestions: data.suggestions }];
  }
}
