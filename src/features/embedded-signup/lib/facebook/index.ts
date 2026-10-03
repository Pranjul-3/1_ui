import { mockSignupSdk } from "./mockSdk";
import { realSignupSdk } from "./realSdk";
import type { SignupSdk } from "./signupSdk";

/** Always the real Facebook popup, unless VITE_MOCK_FACEBOOK_SDK=true (offline development). */
export const signupSdk: SignupSdk = import.meta.env.VITE_MOCK_FACEBOOK_SDK === "true" ? mockSignupSdk : realSignupSdk;

export { SignupSdkError, type SignupSdk } from "./signupSdk";
export type * from "./facebook.types";
