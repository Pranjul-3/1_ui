import { EMBEDDED_SIGNUP_TEXT } from "@/shared/config/constants";
import { META_APP_CONFIG } from "../config/embeddedSignup.config";
import type { EmbeddedSignupConfig } from "../lib/loginOptions";

const E = EMBEDDED_SIGNUP_TEXT.errors;

export type SignupConfigState =
  | { status: "error"; message: string }
  | { status: "ready"; config: EmbeddedSignupConfig };

/** Meta app settings from META_APP_CONFIG (embeddedSignup.config.ts); an error names the first missing value. */
export function getEmbeddedSignupConfig(): SignupConfigState {
  const { appId, configurationId, solutionId, isBsp, providerId } =
    META_APP_CONFIG;
  if (!appId.trim()) return { status: "error", message: E.noAppId };
  if (!configurationId.trim())
    return { status: "error", message: E.noConfigId };
  if (!isBsp && !solutionId.trim())
    return { status: "error", message: E.noSolutionId };
  if (!providerId) return { status: "error", message: E.noProviderId };
  return {
    status: "ready",
    config: {
      appId: appId.trim(),
      configId: configurationId.trim(),
      solutionId: solutionId.trim(),
      isBsp,
      providerId,
    },
  };
}
