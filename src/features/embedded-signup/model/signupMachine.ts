import type { MetaSessionEvent } from "../lib/metaEvents";

/**
 * idle → authenticating → awaitingDetails → submitting → completed
 *                 ↘ error (any step)                 ↘ error
 * The POST is sent once the auth code AND the WABA / phone ids have arrived, in any order.
 */
export type SignupStatus =
  | "idle"
  | "authenticating"
  | "awaitingDetails"
  | "submitting"
  | "completed"
  | "error";

export interface SignupState {
  status: SignupStatus;
  authCode?: string;
  phoneNumberId?: string;
  wabaId?: string;
  isCoexistence: boolean;
  sessionId?: string;
  error?: string;
  /** WABA connected by the last successful signup. */
  connectedWabaId?: string;
}

export type SignupAction =
  | { type: "start" }
  | { type: "authCode"; code: string }
  | { type: "metaEvent"; event: MetaSessionEvent }
  | { type: "submit" }
  | { type: "succeeded" }
  | { type: "failed"; message: string };

export const initialSignupState: SignupState = {
  status: "idle",
  isCoexistence: false,
};

const advance = (state: SignupState): SignupState =>
  state.status === "authenticating" && state.authCode
    ? { ...state, status: "awaitingDetails" }
    : state;

export function signupReducer(
  state: SignupState,
  action: SignupAction,
): SignupState {
  switch (action.type) {
    case "start":
      return {
        ...initialSignupState,
        status: "authenticating",
        connectedWabaId: state.connectedWabaId,
      };

    case "authCode":
      if (!isActive(state)) return state;
      return advance({ ...state, authCode: action.code });

    case "metaEvent": {
      if (!isActive(state)) return state;
      const { event } = action;
      switch (event.type) {
        case "META_AUTH_RESPONSE":
          return advance({ ...state, authCode: event.authResponse.code });
        case "WA_EMBEDDED_SIGNUP":
          if (
            event.event !== "FINISH" &&
            event.event !== "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING"
          )
            return state;
          return advance({
            ...state,
            phoneNumberId: event.data.phone_number_id,
            wabaId: event.data.waba_id,
            isCoexistence:
              event.event === "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING",
          });
        case "WA_SESSION_UPDATE":
          return event.payload.session_id
            ? { ...state, sessionId: event.payload.session_id }
            : state;
        case "WA_SESSION_ERROR":
          return {
            ...state,
            status: "error",
            error: event.payload.error_message,
          };
      }
      return state;
    }

    case "submit":
      return { ...state, status: "submitting" };
    case "succeeded":
      return {
        ...initialSignupState,
        status: "completed",
        connectedWabaId: state.wabaId,
      };
    case "failed":
      return { ...state, status: "error", error: action.message };
  }
}

/** Collecting data from Meta (events after completion/failure are ignored). */
export const isActive = (state: SignupState) =>
  state.status === "authenticating" || state.status === "awaitingDetails";

export type ReadySignupState = SignupState & {
  authCode: string;
  wabaId: string;
  phoneNumberId: string;
};

/** All three values from Meta are in; narrows the type so they can be used without checks. */
export const isReadyToSubmit = (
  state: SignupState,
): state is ReadySignupState =>
  isActive(state) &&
  !!state.authCode &&
  !!state.wabaId &&
  !!state.phoneNumberId;
