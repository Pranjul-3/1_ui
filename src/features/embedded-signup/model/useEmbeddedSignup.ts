import { useEffect, useReducer, useState } from "react";
import { EMBEDDED_SIGNUP_TEXT } from "@/shared/config/constants";
import { useEmbeddedSignupMutation, type EmbeddedSignupRequest } from "@/shared/api/embedded-signup";
import { toSignupErrorMessage } from "../lib/errorMessage";
import { signupSdk } from "../lib/facebook";
import { buildLoginOptions } from "../lib/loginOptions";
import { initialSignupState, isReadyToSubmit, signupReducer } from "./signupMachine";
import { useEmbeddedSignupConfig } from "./useEmbeddedSignupConfig";

type SdkStatus = "idle" | "loading" | "ready" | "error";

/** Whole embedded-signup flow for one TUC: config → SDK → Meta popup/events → POST → refresh. */
export function useEmbeddedSignup(tucId: number | undefined) {
  const configState = useEmbeddedSignupConfig(tucId);
  const config = configState.status === "ready" ? configState.config : null;
  const [state, dispatch] = useReducer(signupReducer, initialSignupState);
  const [sdkStatus, setSdkStatus] = useState<SdkStatus>("idle");
  const [sdkError, setSdkError] = useState<string>();
  const mutation = useEmbeddedSignupMutation();

  // Preload + init the SDK as soon as the app id is known, so the click can open the popup immediately.
  const appId = config?.appId;
  useEffect(() => {
    if (!appId) return;
    let cancelled = false;
    setSdkStatus("loading");
    signupSdk
      .load(appId)
      .then(() => !cancelled && setSdkStatus("ready"))
      .catch((error: unknown) => {
        if (cancelled) return;
        setSdkStatus("error");
        setSdkError(toSignupErrorMessage(error));
      });
    return () => {
      cancelled = true;
    };
  }, [appId]);

  // Listen to Meta's window messages while the page is open.
  useEffect(() => signupSdk.subscribe((event) => dispatch({ type: "metaEvent", event })), []);

  // Send the exact warcs payload once the code + ids are in.
  useEffect(() => {
    if (!config || !tucId || !isReadyToSubmit(state)) return;
    const body: EmbeddedSignupRequest = {
      provider_id: config.providerId,
      phone_number_id: state.phoneNumberId,
      waba_id: state.wabaId,
      auth_code: state.authCode,
      tuc_id: tucId,
      ...(state.isCoexistence ? { is_coexistence: true as const } : {}),
    };
    dispatch({ type: "submit" });
    mutation.mutate(
      { body },
      {
        onSuccess: () => dispatch({ type: "succeeded" }),
        onError: (error) => dispatch({ type: "failed", message: toSignupErrorMessage(error) }),
      },
    );
  }, [state, config, tucId, mutation]);

  /** Click handler. Calls FB.login synchronously (nothing awaited first) so the popup isn't blocked. */
  const start = () => {
    if (!config || sdkStatus !== "ready") return;
    dispatch({ type: "start" });
    signupSdk
      .login(buildLoginOptions(config))
      .then(({ code }) => dispatch({ type: "authCode", code }))
      .catch((error: unknown) => dispatch({ type: "failed", message: toSignupErrorMessage(error) }));
  };

  const S = EMBEDDED_SIGNUP_TEXT.status;
  const statusMessage =
    configState.status === "loading"
      ? S.loadingConfig
      : sdkStatus === "loading"
        ? S.loadingSdk
        : state.status === "authenticating"
          ? S.authenticating
          : state.status === "awaitingDetails"
            ? S.awaitingDetails
            : state.status === "submitting"
              ? S.submitting
              : state.status === "completed"
                ? S.completed
                : undefined;

  const error =
    configState.status === "error"
      ? configState.message
      : sdkStatus === "error"
        ? sdkError
        : state.status === "error"
          ? state.error ?? EMBEDDED_SIGNUP_TEXT.errors.sessionError
          : undefined;

  const canStart = !!config && sdkStatus === "ready" && (state.status === "idle" || state.status === "completed" || state.status === "error");

  return {
    configState,
    status: state.status,
    error,
    statusMessage,
    connectedWabaId: state.connectedWabaId,
    canStart,
    /** Why "Add WABA" can't be clicked right now (shown in its tooltip). */
    disabledReason: canStart ? undefined : error ?? statusMessage ?? EMBEDDED_SIGNUP_TEXT.errors.notReady,
    isBusy: state.status === "authenticating" || state.status === "awaitingDetails" || state.status === "submitting",
    start,
  };
}
