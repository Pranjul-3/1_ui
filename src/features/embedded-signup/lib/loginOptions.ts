import {
  EMBEDDED_SIGNUP_FEATURE_TYPE,
  EMBEDDED_SIGNUP_SESSION_INFO_VERSION,
} from "../config/embeddedSignup.config";
import type { FacebookLoginOptions } from "./facebook/facebook.types";

export interface EmbeddedSignupConfig {
  appId: string;
  configId: string;
  solutionId: string;
  isBsp: boolean;
  providerId: number;
}

/** Exactly the FB.login options warcs-ui sends. */
export const buildLoginOptions = ({
  configId,
  solutionId,
  isBsp,
}: EmbeddedSignupConfig): FacebookLoginOptions => ({
  config_id: configId,
  response_type: "code",
  override_default_response_type: true,
  extras: {
    setup: isBsp ? {} : { solutionID: solutionId },
    featureType: EMBEDDED_SIGNUP_FEATURE_TYPE,
    sessionInfoVersion: EMBEDDED_SIGNUP_SESSION_INFO_VERSION,
  },
});
