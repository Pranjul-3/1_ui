// Technical settings (not UI text). Values match warcs-ui exactly.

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
