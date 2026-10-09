import { defineEndpoint } from "../core";
import type {
  EmbeddedSignupRequest,
  EmbeddedSignupResponse,
} from "./embeddedSignup.types";

// Real warcs path. Dummy response: shared/api/mocks.
export const EMBEDDED_SIGNUP_ENDPOINT = defineEndpoint<
  EmbeddedSignupResponse,
  EmbeddedSignupRequest
>({
  key: "embeddedSignup",
  method: "POST",
  path: () => "wa_onboard/embedded_signup",
});
