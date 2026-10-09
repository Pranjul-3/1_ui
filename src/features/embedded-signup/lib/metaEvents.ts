import { META_ALLOWED_ORIGINS } from "../config/embeddedSignup.config";

// Events Meta posts to the window during embedded signup (same set warcs handled).

export interface MetaAuthEvent {
  type: "META_AUTH_RESPONSE";
  authResponse: { code: string; expires_in: number; user_id?: string | null };
  status: "connected" | "not_authorized";
}

export type EmbeddedSignupStep =
  | "FINISH"
  | "START"
  | "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING"
  | "CANCEL"
  | "ERROR";

export interface WAEmbeddedSignupEvent {
  type: "WA_EMBEDDED_SIGNUP";
  data: { phone_number_id: string; waba_id: string };
  event: EmbeddedSignupStep;
  version: string;
}

export interface WASessionEvent {
  type: "WA_SESSION_UPDATE" | "WA_SESSION_ERROR";
  payload: {
    session_id?: string;
    expires_in?: number;
    error_code?: string;
    error_message?: string;
  };
}

export type MetaSessionEvent =
  MetaAuthEvent | WAEmbeddedSignupEvent | WASessionEvent;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;
const optionalString = (value: unknown) =>
  typeof value === "string" ? value : undefined;
const optionalNumber = (value: unknown) =>
  typeof value === "number" ? value : undefined;

/** Validates a raw postMessage payload; anything unexpected is ignored (returns null). */
export function parseMetaEvent(raw: unknown): MetaSessionEvent | null {
  let data: unknown = raw;
  if (typeof raw === "string") {
    if (!raw.startsWith("{")) return null;
    try {
      data = JSON.parse(raw) as unknown;
    } catch {
      return null;
    }
  }
  if (!isRecord(data)) return null;

  if (
    isRecord(data.authResponse) &&
    typeof data.authResponse.code === "string" &&
    (data.status === "connected" || data.status === "not_authorized")
  ) {
    return {
      type: "META_AUTH_RESPONSE",
      authResponse: {
        code: data.authResponse.code,
        expires_in: Number(data.authResponse.expires_in) || 0,
        user_id: optionalString(data.authResponse.user_id) ?? null,
      },
      status: data.status,
    };
  }

  if (
    data.type === "WA_EMBEDDED_SIGNUP" &&
    isRecord(data.data) &&
    typeof data.event === "string"
  ) {
    return {
      type: "WA_EMBEDDED_SIGNUP",
      data: {
        phone_number_id: optionalString(data.data.phone_number_id) ?? "",
        waba_id: optionalString(data.data.waba_id) ?? "",
      },
      event: data.event as EmbeddedSignupStep,
      version: optionalString(data.version) ?? "",
    };
  }

  if (
    (data.type === "WA_SESSION_UPDATE" || data.type === "WA_SESSION_ERROR") &&
    isRecord(data.payload)
  ) {
    return {
      type: data.type,
      payload: {
        session_id: optionalString(data.payload.session_id),
        expires_in: optionalNumber(data.payload.expires_in),
        error_code: optionalString(data.payload.error_code),
        error_message: optionalString(data.payload.error_message),
      },
    };
  }
  return null;
}

/** Only trust messages from Meta's own windows. */
export const isMetaOrigin = (origin: string) =>
  META_ALLOWED_ORIGINS.includes(origin);
