// Shapes of the WhatsApp template APIs (same as warcs-ui shared/api/whatsAppTemplate).

export type WaCategory = "MARKETING" | "UTILITY" | "AUTHENTICATION";

export type WaTemplateStatus =
  | "APPROVED"
  | "ARCHIVED"
  | "DISABLED"
  | "FLAGGED"
  | "IN_APPEAL"
  | "LIMIT_EXCEEDED"
  | "LOCKED"
  | "PAUSED"
  | "PENDING"
  | "PENDING_DELETION"
  | "REJECTED"
  | "REINSTATED";

export type WaSortColumn =
  | "template_name"
  | "status"
  | "created_on"
  | "updated_on"
  | "category"
  | "language"
  | "quality_rating";

/* ---------- Meta template body ---------- */

export interface WaNamedParam {
  param_name: string;
  example: string;
}

export interface WaComponentExample {
  header_text?: string[];
  header_text_named_params?: WaNamedParam[];
  header_handle?: string[];
  body_text?: string[][];
  body_text_named_params?: WaNamedParam[];
}

export interface WaSupportedApp {
  package_name: string;
  signature_hash: string;
}

/** A button as it goes over the wire (type lower-cased by the payload builder, warcs normalizeButton). */
export interface WaMetaButton {
  type: string;
  text?: string;
  url?: string;
  example?: string[] | string;
  urlType?: string;
  otp_type?: string;
  autofill_text?: string;
  phone_number?: string;
  flow_action?: string;
  navigate_screen?: string;
  flow_id?: string;
  icon?: string;
  is_url_tracking?: boolean;
  get_location?: boolean;
  zero_tap_terms_accepted?: boolean;
  supported_apps?: WaSupportedApp[];
}

export interface WaMetaComponent {
  type: string;
  format?: string;
  text?: string;
  example?: WaComponentExample;
  buttons?: WaMetaButton[];
  limited_time_offer?: { text: string; has_expiration: boolean };
  add_security_recommendation?: boolean;
  code_expiration_minutes?: number;
  /** CAROUSEL: 2–10 cards, each with its own header / body / buttons. */
  cards?: WaMetaCard[];
}

export interface WaMetaCard {
  components: WaMetaComponent[];
}

export interface WaMetaTemplate {
  name: string;
  language: string;
  category: WaCategory;
  sub_category?: "ORDER_STATUS";
  parameter_format?: "NAMED" | "POSITIONAL";
  components: WaMetaComponent[];
  message_send_ttl_seconds?: number;
}

/** POST templates/wa — the "data" JSON (key order as warcs). */
export interface WaCreateRequest {
  meta: WaMetaTemplate;
  tuc_id?: string;
  update_by: string;
  template_type: string;
  template_name: string;
  bot_id: string;
}

/** PUT templates/wa. */
export interface WaUpdateRequest {
  meta: WaMetaTemplate;
  bot_id: string;
  tuc_id?: string;
  update_by: string;
  template_type: string;
  template_name: string;
  template_id: string;
}

export interface WaSaveResponse {
  success?: boolean;
  status_code?: number;
  id?: number;
  status?: string;
  category?: string;
  name?: string;
  message?: string;
}

/* ---------- list ---------- */

export interface WaTemplateListRequest {
  bot_id: string;
  limit: number;
  page_no: number;
  sort_by_column: WaSortColumn;
  is_asc: boolean;
  template_name?: string;
  language?: string;
  category?: WaCategory;
  quality_rating?: string;
  status?: WaTemplateStatus[];
}

export interface WaTemplateListItem {
  id: string;
  template_name: string;
  status: WaTemplateStatus[];
  created_on: string;
  updated_on: string;
  category: WaCategory;
  language: string;
  quality_rating: string | null;
  data: {
    reason?: string;
    web_template_type?: string;
    [key: string]: unknown;
  } | null;
  meta_template_id?: string;
}

export interface WaTemplateListResponse {
  page_details: { pageNo: number; limit: number; total_count: number };
  data: WaTemplateListItem[];
}

/* ---------- detail (GET templates/{id}) ---------- */

export interface WaTemplateDetail {
  id: number;
  template_name: string;
  template_status: string;
  template_type: string;
  meta_template_id?: string;
  language: string;
  bot_id: string;
  created_on: string;
  updated_on: string;
  request: WaMetaTemplate;
  data?: {
    web_template_type?: string;
    reason?: string;
    [key: string]: unknown;
  };
}

export interface WaTemplateIdParams {
  id: number;
}

/* ---------- delete ---------- */

export interface WaTemplateDeleteRequest {
  id: number;
  update_by: string;
}

export interface WaTemplateDeleteResponse {
  success: boolean;
  message: string;
}

/** Body of a failed delete when campaigns still use the template. */
export interface WaDeleteErrorDetails {
  message?: string;
  active_campaigns?: unknown[];
}

/** GET templates/sync/{wabaId}: pulls the WABA's templates from Meta (warcs syncMetaTemplates). */
export interface WaSyncParams {
  wabaId: string;
}

export interface WaSyncResponse {
  success?: boolean;
  message?: string;
  synced_count?: number;
  /** Templates that could not be synced. */
  errors?: Array<{ template_id: string; error: string }>;
}
