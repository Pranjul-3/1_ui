// RCS template API contract (identical to warcs-ui).

/* ------------------------------------------------------------------ */
/* Suggestions (buttons / chips)                                       */
/* ------------------------------------------------------------------ */

export type RcsSuggestionType =
  | "reply"
  | "dialer_action"
  | "url_action"
  | "view_location_latlong"
  | "view_location_query"
  | "share_location"
  | "calendar_event"
  /** UI-only type; sent to the API as `url_action` with `is_url_tracking: true`. */
  | "url_button_with_tracking";

export type RcsDialType = "PHONE_NUMBER" | "USSD" | "SHORT_CODE" | "TOLL_FREE";

/** How a URL opens. Sent as the UI value, exactly like warcs. */
export type RcsUrlApplication =
  "BROWSER" | "Webview-Full" | "Webview-Tall" | "Webview-Half";

export interface RcsSuggestion {
  suggestionType: RcsSuggestionType;
  displayText: string;
  postback: string;
  suggestionId?: string;
  // url_action / url_button_with_tracking
  url?: string;
  application?: RcsUrlApplication;
  webviewViewMode?: "TALL" | "HALF" | "FULL";
  get_location?: boolean;
  is_url_tracking?: boolean;
  // url_button_with_tracking (UI only)
  domain?: string;
  variableName?: string;
  fullUrl?: string;
  // dialer_action
  dialType?: RcsDialType;
  phoneNumber?: string;
  // view_location_latlong
  latitude?: string;
  longitude?: string;
  label?: string;
  // view_location_query
  query?: string;
  // calendar_event
  startTime?: string;
  endTime?: string;
  title?: string;
  description?: string;
  /** Free text, e.g. "Asia/Kolkata" (optional, sent as typed). */
  timeZone?: string;
}

/* ------------------------------------------------------------------ */
/* rich_template_data                                                  */
/* ------------------------------------------------------------------ */

export type RcsTemplateType = "text_message" | "rich_card" | "carousel";
export type RcsTemplateState = "Create" | "Submit";
export type RcsCardOrientation = "VERTICAL" | "HORIZONTAL";
export type RcsCardAlignment = "LEFT" | "RIGHT";
export type RcsCardHeight = "SHORT_HEIGHT" | "MEDIUM_HEIGHT";
export type RcsCardWidth = "SMALL_WIDTH" | "MEDIUM_WIDTH";

export interface RcsCard {
  cardTitle: string;
  cardDescription: string;
  /** Uploaded file name (sent in multimedia_files). Empty when `mediaUrl` is an http(s) URL. */
  fileName?: string;
  mediaUrl?: string;
  thumbnailFileName?: string;
  thumbnailUrl?: string;
  suggestions: RcsSuggestion[];
}

export interface RcsTextMessageData {
  name: string;
  type: "text_message";
  textMessageContent: string;
  suggestions: RcsSuggestion[];
  templateState: RcsTemplateState;
}

export interface RcsRichCardData {
  name: string;
  type: "rich_card";
  orientation: RcsCardOrientation;
  /** Only for HORIZONTAL. */
  alignment?: RcsCardAlignment;
  /** Only for VERTICAL. */
  height?: RcsCardHeight;
  standAlone: RcsCard;
  templateState: RcsTemplateState;
}

export interface RcsCarouselData {
  name: string;
  type: "carousel";
  height: RcsCardHeight;
  width: RcsCardWidth;
  carouselList: RcsCard[];
  templateState: RcsTemplateState;
}

export type RcsRichTemplateData =
  RcsTextMessageData | RcsRichCardData | RcsCarouselData;

/* ------------------------------------------------------------------ */
/* POST / PUT templates/rcs  (multipart: "data" JSON + "multimedia_files") */
/* ------------------------------------------------------------------ */

export interface RcsProviderBlock {
  rich_template_data: RcsRichTemplateData;
  /** File names of the uploads (and existing file names when editing). */
  multimedia_files: string[];
}

/** Top-level fields of the "data" JSON, in the order warcs sends them. */
export interface RcsTemplatePayloadBase {
  template_name: string;
  template_type: RcsTemplateType;
  template_id: string;
  update_by: string;
  tuc_id?: string;
  bot_id: string;
}

/**
 * Everything needed for one create/update request.
 * The "data" JSON is `{ ...payload, [providerKey]: provider }`; `files` go in "multimedia_files".
 */
export interface RcsTemplateSubmission {
  payload: RcsTemplatePayloadBase;
  /** Provider payload key, e.g. "jio" (from providers/template_payload_type). */
  providerKey: string;
  provider: RcsProviderBlock;
  files: File[];
}

/** The parsed "data" JSON object exactly as sent. */
export type RcsTemplateDataJson = RcsTemplatePayloadBase & {
  [providerKey: string]: RcsProviderBlock | string | boolean | undefined;
};

/* ------------------------------------------------------------------ */
/* GET templates/{id}                                                  */
/* ------------------------------------------------------------------ */

export interface RcsVariableDetail {
  variable: string;
  cardIndex?: number | null;
  domainName?: string | null;
  buttonIndex?: number | null;
  componentType: string;
  parameterType: string;
}

export interface RcsTemplateApiError {
  code: number;
  status: string;
  message: string;
}

export interface RcsTemplateDetail {
  id: number;
  template_name: string;
  template_status: string;
  template_type: string;
  provider_id: number;
  bot_id: string;
  created_on: string;
  updated_on: string;
  onextel_template_id: string;
  sender_profile?: string;
  message_type?: string;
  /** The template is always rebuilt from the request payload (like warcs). */
  request: {
    rich_template_data: RcsRichTemplateData;
    multimedia_files?: string[];
    media_file?: unknown;
  };
  response: {
    templateModel?: unknown;
    error?: RcsTemplateApiError;
  };
  variable_details: RcsVariableDetail[];
}

export interface RcsTemplateIdParams {
  id: number;
}

/** Create/update answer. warcs does not read it; the dummy API returns the saved record. */
export type RcsTemplateSaveResponse = RcsTemplateDetail;

/* ------------------------------------------------------------------ */
/* POST templates/get_template/rcs  (paginated list)                   */
/* ------------------------------------------------------------------ */

export type RcsMessageTypeName = "transactional" | "promotional" | "otp";
export type RcsTemplateStatus = "Approved" | "Pending" | "Rejected";
export type RcsSortColumn =
  "template_name" | "status" | "updated_on" | "template_type";
export type RcsListTemplateType = "text_message" | "rich_card" | "carousel";

export interface RcsTemplateListRequest {
  sender_profile: string;
  message_type: RcsMessageTypeName;
  tuc_id: number;
  limit: number;
  page_no: number;
  sort_by_column?: RcsSortColumn;
  is_asc?: boolean;
  template_name?: string | null;
  template_type?: RcsListTemplateType | null;
  status?: RcsTemplateStatus[] | null;
}

export interface RcsTemplateListItem {
  id: string;
  template_name: string;
  status: RcsTemplateStatus[];
  created_on: string;
  updated_on: string;
  type: string;
  data: { reason?: string } | null;
}

export interface RcsTemplateListResponse {
  page_details: { pageNo: number; limit: number; total_count: number };
  data: RcsTemplateListItem[];
}

/* ------------------------------------------------------------------ */
/* DELETE templates/rcs                                                */
/* ------------------------------------------------------------------ */

export interface RcsTemplateDeleteRequest {
  id: number;
  update_by: string;
}

export interface RcsTemplateDeleteResponse {
  success: boolean;
  message: string;
}
