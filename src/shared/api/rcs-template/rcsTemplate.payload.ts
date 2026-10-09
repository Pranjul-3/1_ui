// Builds the exact request body warcs-ui sends for POST/PUT templates/rcs.
import type {
  RcsCard,
  RcsRichTemplateData,
  RcsSuggestion,
  RcsTemplateDataJson,
  RcsTemplatePayloadBase,
  RcsTemplateSubmission,
} from "./rcsTemplate.types";

type SuggestionField = keyof RcsSuggestion;

const BASE_FIELDS: SuggestionField[] = [
  "suggestionType",
  "displayText",
  "postback",
  "suggestionId",
];
const URL_FIELDS: SuggestionField[] = [
  "url",
  "application",
  "webviewViewMode",
  "get_location",
  "is_url_tracking",
];
const FIELDS_BY_TYPE: Record<
  RcsSuggestion["suggestionType"],
  SuggestionField[]
> = {
  reply: [],
  url_action: URL_FIELDS,
  url_button_with_tracking: URL_FIELDS,
  dialer_action: ["phoneNumber"],
  view_location_latlong: ["latitude", "longitude", "label"],
  view_location_query: ["query"],
  share_location: [],
  calendar_event: ["startTime", "endTime", "title", "description", "timeZone"],
};
/** Fields removed unless allowed for the type (`dialType` is intentionally not in this list: warcs keeps it). */
const OPTIONAL_FIELDS: SuggestionField[] = [
  "url",
  "phoneNumber",
  "latitude",
  "longitude",
  "label",
  "query",
  "startTime",
  "endTime",
  "title",
  "description",
  "timeZone",
  "application",
  "webviewViewMode",
  "get_location",
  "is_url_tracking",
];

const VARIABLE_IN_URL = /\{\{[^}]+\}\}/;

/** warcs `transformSuggestion` + the `delete webviewViewMode` applied right after it. */
export function toApiSuggestion(original: RcsSuggestion): RcsSuggestion {
  const s: RcsSuggestion = { ...original };
  const isTracking = s.suggestionType === "url_button_with_tracking";

  const combinedUrl = (() => {
    if (s.fullUrl) return s.fullUrl;
    if (s.domain && s.variableName) {
      const base = String(s.domain).trim().replace(/\s+/g, "");
      return `${base}${base.endsWith("/") ? "" : "/"}{{${s.variableName}}}`;
    }
    return s.url;
  })();

  if (isTracking) {
    s.suggestionType = "url_action";
    s.url = combinedUrl;
    s.is_url_tracking = true;
    s.get_location = true;
  } else if (s.suggestionType === "url_action") {
    s.url = combinedUrl;
    if (combinedUrl && VARIABLE_IN_URL.test(combinedUrl)) s.get_location = true;
    else delete s.get_location;
  }

  delete s.domain;
  delete s.variableName;
  delete s.fullUrl;
  if (!isTracking && s.suggestionType === "url_action")
    delete s.is_url_tracking;

  // Uses the type as it was before the tracking → url_action rename (same as warcs).
  const allowed = new Set<SuggestionField>([
    ...BASE_FIELDS,
    ...FIELDS_BY_TYPE[original.suggestionType],
  ]);
  OPTIONAL_FIELDS.forEach((field) => {
    if (!allowed.has(field)) delete s[field];
  });
  delete s.webviewViewMode;
  return s;
}

const isHttpUrl = (s?: string) =>
  typeof s === "string" && /^https?:\/\//i.test(s);
const isBlobLike = (s?: string) =>
  typeof s === "string" && /^(blob:|data:)/i.test(s);

/** Only one of file name / URL is sent per media slot. */
function sanitizePair<T extends object, F extends keyof T, U extends keyof T>(
  obj: T,
  fileKey: F,
  urlKey: U,
) {
  const url = obj[urlKey];
  if (typeof url !== "string") return;
  if (isHttpUrl(url)) (obj[fileKey] as unknown) = "";
  else if (isBlobLike(url)) (obj[urlKey] as unknown) = "";
}

const prepareCard = (card: RcsCard): RcsCard => {
  const copy: RcsCard = {
    ...card,
    suggestions: card.suggestions.map(toApiSuggestion),
  };
  sanitizePair(copy, "fileName", "mediaUrl");
  sanitizePair(copy, "thumbnailFileName", "thumbnailUrl");
  return copy;
};

/** warcs submit sanitisation: orientation cleanup, templateState, media pairs, suggestion transform. */
export function prepareRichTemplateData(
  data: RcsRichTemplateData,
): RcsRichTemplateData {
  switch (data.type) {
    case "rich_card": {
      const copy = {
        ...data,
        templateState: "Create" as const,
        standAlone: prepareCard(data.standAlone),
      };
      if (copy.orientation === "HORIZONTAL") {
        delete copy.height;
        copy.alignment = copy.alignment ?? "LEFT";
      } else {
        delete copy.alignment;
        copy.height = copy.height ?? "SHORT_HEIGHT";
      }
      return copy;
    }
    case "carousel":
      return {
        ...data,
        templateState: "Create",
        carouselList: data.carouselList.map(prepareCard),
      };
    case "text_message":
      return {
        ...data,
        templateState: "Create",
        suggestions: data.suggestions.map(toApiSuggestion),
      };
  }
}

/** Update only (warcs transformUpdatePayload): empty strings instead of missing card file names. */
function withEmptyFileNames(data: RcsRichTemplateData): RcsRichTemplateData {
  const fill = (card: RcsCard): RcsCard => ({
    ...card,
    fileName: card.fileName || "",
    thumbnailFileName: card.thumbnailFileName || "",
  });
  if (data.type === "rich_card")
    return { ...data, standAlone: fill(data.standAlone) };
  if (data.type === "carousel")
    return { ...data, carouselList: data.carouselList.map(fill) };
  return data;
}

export interface SubmissionInput {
  base: RcsTemplatePayloadBase;
  providerKey: string;
  richTemplateData: RcsRichTemplateData;
  /** New uploads (File) and file names already stored on the server (string), in slot order. */
  multimedia: Array<File | string>;
}

const uniqueMultimedia = (items: Array<File | string>) => {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = typeof item === "string" ? `s:${item}` : `f:${item.name}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

function buildSubmission(
  input: SubmissionInput,
  richTemplateData: RcsRichTemplateData,
  templateId: string,
): RcsTemplateSubmission {
  const multimedia = uniqueMultimedia(input.multimedia);
  const { base } = input;
  return {
    // Key order matches warcs (formatting flags are intentionally not sent).
    payload: {
      template_name: base.template_name,
      template_type: base.template_type,
      template_id: templateId,
      update_by: base.update_by,
      ...(base.tuc_id ? { tuc_id: base.tuc_id } : {}),
      bot_id: base.bot_id,
    },
    providerKey: input.providerKey,
    provider: {
      rich_template_data: richTemplateData,
      multimedia_files: multimedia.map((item) =>
        typeof item === "string" ? item : item.name,
      ),
    },
    files: multimedia.filter((item): item is File => typeof item !== "string"),
  };
}

/** POST templates/rcs */
export const buildCreateSubmission = (
  input: SubmissionInput,
): RcsTemplateSubmission =>
  buildSubmission(
    input,
    prepareRichTemplateData(input.richTemplateData),
    input.base.template_id,
  );

/** PUT templates/rcs — `template_id` is replaced by the record id (warcs transformUpdatePayload). */
export const buildUpdateSubmission = (
  id: string,
  input: SubmissionInput,
): RcsTemplateSubmission =>
  buildSubmission(
    input,
    withEmptyFileNames(prepareRichTemplateData(input.richTemplateData)),
    id,
  );

/** The "data" JSON object exactly as it is sent (key order included). */
export const submissionToJson = (
  submission: RcsTemplateSubmission,
): RcsTemplateDataJson => ({
  ...submission.payload,
  [submission.providerKey]: submission.provider,
});

/** multipart body: "data" (JSON string) + one "multimedia_files" entry per uploaded file. */
export function encodeSubmission(submission: RcsTemplateSubmission): FormData {
  const form = new FormData();
  form.append("data", JSON.stringify(submissionToJson(submission)));
  submission.files.forEach((file) => form.append("multimedia_files", file));
  return form;
}
