import { delay } from "@/shared/api";
import { MOCK_SDK_STEP_MS } from "../../config/embeddedSignup.config";
import type { MetaSessionEvent } from "../metaEvents";
import type { SignupSdk } from "./signupSdk";

/**
 * Dummy Meta popup: returns an auth code, then posts the same WA_EMBEDDED_SIGNUP FINISH event
 * the real popup sends, so the rest of the flow (state, POST payload, refresh) runs unchanged.
 */
const listeners = new Set<(event: MetaSessionEvent) => void>();
const randomDigits = (length: number) =>
  Array.from({ length }, () => Math.floor(Math.random() * 10)).join("");

export const mockSignupSdk: SignupSdk = {
  load: () => delay(MOCK_SDK_STEP_MS / 2),

  login: async () => {
    await delay(MOCK_SDK_STEP_MS);
    const code = `mock-auth-code-${randomDigits(8)}`;
    window.setTimeout(() => {
      const event: MetaSessionEvent = {
        type: "WA_EMBEDDED_SIGNUP",
        event: "FINISH",
        version: "3",
        data: {
          phone_number_id: `1${randomDigits(14)}`,
          waba_id: `1${randomDigits(14)}`,
        },
      };
      listeners.forEach((listener) => listener(event));
    }, MOCK_SDK_STEP_MS);
    return { code };
  },

  subscribe: (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
