import { EMBEDDED_SIGNUP_TEXT } from "@/shared/config/constants";
import { isApiError } from "@/shared/api";
import { SignupSdkError } from "./facebook";

const E = EMBEDDED_SIGNUP_TEXT.errors;

/** Same patterns warcs-ui mapped to friendly messages, applied to any error in the flow. */
export function toSignupErrorMessage(error: unknown): string {
  if (error instanceof SignupSdkError) {
    return error.reason === "load"
      ? E.sdkLoadFailed
      : error.reason === "notReady"
        ? E.sdkNotReady
        : E.loginCancelled;
  }
  if (!isApiError(error)) return E.generic;

  const message = error.message;
  if (message.includes("provider_id is not available"))
    return E.providerUnavailable;
  if (message.includes("not assigned to channel_id"))
    return E.providerNotAssigned;
  if (message.includes("phone_number_id")) return E.invalidPhoneNumberId;
  if (message.includes("waba_id")) return E.invalidWabaId;
  if (message.includes("auth_code")) return E.invalidAuthCode;
  return message || E.generic;
}
