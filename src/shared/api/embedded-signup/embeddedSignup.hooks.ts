import { apiEndpointKey, useApiMutation } from "../core";
import { PHONE_NUMBERS_ENDPOINT } from "../phone-numbers";
import { WABA_IDS_ENDPOINT } from "../waba-ids";
import { EMBEDDED_SIGNUP_ENDPOINT } from "./embeddedSignup.endpoint";

/** POST the signup, then refresh the WABA list and phone numbers. */
export const useEmbeddedSignupMutation = () =>
  useApiMutation(EMBEDDED_SIGNUP_ENDPOINT, {
    invalidate: () => [
      apiEndpointKey(WABA_IDS_ENDPOINT),
      apiEndpointKey(PHONE_NUMBERS_ENDPOINT),
    ],
  });
