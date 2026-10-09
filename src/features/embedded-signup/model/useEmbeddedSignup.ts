import { useEffect, useEffectEvent, useRef, useState } from "react";
import { EMBEDDED_SIGNUP_TEXT, LOG_TEXT } from "@/shared/config/constants";
import { logger } from "@/shared/lib";
import {
  useEmbeddedSignupMutation,
  type EmbeddedSignupRequest,
} from "@/shared/api/embedded-signup";
import { toSignupErrorMessage } from "../lib/errorMessage";
import { signupSdk } from "../lib/facebook";
import { buildLoginOptions } from "../lib/loginOptions";
import { useToast } from "@/shared/slices";
import {
  initialSignupState,
  isReadyToSubmit,
  signupReducer,
  type ReadySignupState,
  type SignupAction,
  type SignupState,
} from "./signupMachine";
import { getEmbeddedSignupConfig } from "./embeddedSignupConfig";

type SdkStatus = "idle" | "loading" | "ready" | "error";

/** The auth code is a one-time secret: never written to the console, even in dev. */
const MASKED = "•••";
const safeForLog = (action: SignupAction): unknown => {
  if (action.type === "authCode") return { ...action, code: MASKED };
  if (action.type === "metaEvent" && action.event.type === "META_AUTH_RESPONSE")
    return {
      ...action,
      event: {
        ...action.event,
        authResponse: { ...action.event.authResponse, code: MASKED },
      },
    };
  return action;
};

// The Meta app settings are fixed for the whole session (META_APP_CONFIG).
const configState = getEmbeddedSignupConfig();
const config = configState.status === "ready" ? configState.config : null;

/** Whole embedded-signup flow for one TUC: META_APP_CONFIG → SDK → Meta popup/events → POST → refresh. */
export function useEmbeddedSignup(tucId: number | undefined) {
  const [state, setState] = useState<SignupState>(initialSignupState);
  // The latest state for event handlers (Meta messages arrive outside React renders).
  const current = useRef<SignupState>(initialSignupState);
  const [sdkStatus, setSdkStatus] = useState<SdkStatus>("idle");
  const [sdkError, setSdkError] = useState<string>();
  const mutation = useEmbeddedSignupMutation();
  const toast = useToast();

  /**
   * Every step goes through here: the next state is computed at once, results are toasted as they
   * happen (each failure, even the same message twice), and the POST is sent the moment the auth code
   * AND the WABA / phone ids are all in — whichever arrives last.
   */
  const apply = useEffectEvent((action: SignupAction) => {
    const before = current.current;
    const next = signupReducer(before, action);
    // Dev log: every Meta message with its payload, and every step (ignored ones too, to see why).
    const logged = safeForLog(action);
    if (action.type === "metaEvent")
      logger.info(LOG_TEXT.signup.metaEvent, logged);
    logger.info(
      LOG_TEXT.signup.step(action.type, before.status, next.status),
      logged,
    );
    if (next === before) return;
    current.current = next;
    setState(next);
    if (next.status === "error" && before.status !== "error")
      toast.error(next.error ?? EMBEDDED_SIGNUP_TEXT.errors.sessionError);
    if (next.status === "completed")
      toast.success(EMBEDDED_SIGNUP_TEXT.status.completed);
    if (isReadyToSubmit(next) && config && tucId)
      submit(next, config.providerId, tucId);
  });

  const submit = (ready: ReadySignupState, providerId: number, tuc: number) => {
    const body: EmbeddedSignupRequest = {
      provider_id: providerId,
      phone_number_id: ready.phoneNumberId,
      waba_id: ready.wabaId,
      auth_code: ready.authCode,
      tuc_id: tuc,
      ...(ready.isCoexistence ? { is_coexistence: true as const } : {}),
    };
    apply({ type: "submit" });
    logger.info(LOG_TEXT.signup.submit, { ...body, auth_code: MASKED });
    mutation.mutate(
      { body },
      {
        onSuccess: (response) => {
          logger.info(LOG_TEXT.signup.succeeded, response);
          apply({ type: "succeeded" });
        },
        onError: (error) => {
          logger.error(LOG_TEXT.signup.failed, error);
          apply({ type: "failed", message: toSignupErrorMessage(error) });
        },
      },
    );
  };

  // Preload + init the SDK as soon as the app id is known, so the click can open the popup immediately.
  const appId = config?.appId;
  const sdkFailed = useEffectEvent((message: string, error: unknown) => {
    logger.error(LOG_TEXT.signup.sdkFailed, error);
    setSdkStatus("error");
    setSdkError(message);
    toast.error(message);
  });
  const configMissing = useEffectEvent(() => {
    if (configState.status !== "error") return;
    logger.warn(LOG_TEXT.signup.configMissing, configState.message);
    toast.error(configState.message);
  });
  useEffect(() => {
    // Missing Meta settings: said once when the page opens (also shown on the disabled button).
    if (!appId) return configMissing();
    let cancelled = false;
    setSdkStatus("loading");
    signupSdk
      .load(appId)
      .then(() => {
        if (cancelled) return;
        logger.info(LOG_TEXT.signup.sdkLoaded);
        setSdkStatus("ready");
      })
      .catch((error: unknown) => {
        if (!cancelled) sdkFailed(toSignupErrorMessage(error), error);
      });
    return () => {
      cancelled = true;
    };
  }, [appId]);

  // Listen to Meta's window messages while the page is open.
  useEffect(
    () => signupSdk.subscribe((event) => apply({ type: "metaEvent", event })),
    [],
  );

  /** Click handler. Calls FB.login synchronously (nothing awaited first) so the popup isn't blocked. */
  const start = () => {
    if (!config || sdkStatus !== "ready") return;
    apply({ type: "start" });
    signupSdk
      .login(buildLoginOptions(config))
      .then(({ code }) => apply({ type: "authCode", code }))
      .catch((error: unknown) =>
        apply({ type: "failed", message: toSignupErrorMessage(error) }),
      );
  };

  const S = EMBEDDED_SIGNUP_TEXT.status;
  const statusMessage =
    sdkStatus === "loading"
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
          ? (state.error ?? EMBEDDED_SIGNUP_TEXT.errors.sessionError)
          : undefined;

  const canStart =
    !!config &&
    sdkStatus === "ready" &&
    (state.status === "idle" ||
      state.status === "completed" ||
      state.status === "error");

  return {
    configState,
    status: state.status,
    error,
    statusMessage,
    connectedWabaId: state.connectedWabaId,
    canStart,
    /** Why "Add WABA" can't be clicked right now (shown in its tooltip). */
    disabledReason: canStart
      ? undefined
      : (error ?? statusMessage ?? EMBEDDED_SIGNUP_TEXT.errors.notReady),
    isBusy:
      state.status === "authenticating" ||
      state.status === "awaitingDetails" ||
      state.status === "submitting",
    start,
  };
}
