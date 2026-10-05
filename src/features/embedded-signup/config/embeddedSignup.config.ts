// Technical settings (not UI text). Values match warcs-ui exactly.

/**
 * ============================================================================
 *  META APP SETTINGS FOR WHATSAPP EMBEDDED SIGNUP — fill these in, nothing else to change.
 * ============================================================================
 *  appId            Meta App ID                     (developers.facebook.com → your app → App settings → Basic)
 *  configurationId  Embedded Signup configuration   (your app → Facebook Login for Business → Configurations)
 *  solutionId       Multi-Partner Solution ID       (only when isBsp is false; leave "" when isBsp is true)
 *  isBsp            true if you are a Business Solution Provider (no solution ID sent)
 *  providerId       Your WhatsApp provider id in the backend (sent as `provider_id` to wa_onboard/embedded_signup)
 *
 *  While a required value is empty, "Add WABA" stays disabled and its tooltip says which value is missing.
 */
export const META_APP_CONFIG = {
  appId: "",
  configurationId: "",
  solutionId: "",
  isBsp: false,
  providerId: 0,
};

export const FACEBOOK_SDK_URL = "https://connect.facebook.net/en_US/sdk.js";
export const FACEBOOK_SDK_VERSION = "v24.0";

export const EMBEDDED_SIGNUP_FEATURE_TYPE = "whatsapp_business_app_onboarding";
export const EMBEDDED_SIGNUP_SESSION_INFO_VERSION = "3";

/** postMessage events are only accepted from these origins. */
export const META_ALLOWED_ORIGINS = [
  "https://www.facebook.com",
  "https://web.facebook.com",
  "https://whatsapp.com",
  "https://web.whatsapp.com",
];

/** Simulated time the dummy Meta popup takes. */
export const MOCK_SDK_STEP_MS = 700;
