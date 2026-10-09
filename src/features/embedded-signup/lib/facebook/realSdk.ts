import {
  FACEBOOK_SDK_URL,
  FACEBOOK_SDK_VERSION,
} from "../../config/embeddedSignup.config";
import { isMetaOrigin, parseMetaEvent } from "../metaEvents";
import { SignupSdkError, type SignupSdk } from "./signupSdk";

let loading: Promise<void> | null = null;

/** Loads sdk.js once and calls FB.init with the same settings as warcs-ui. */
function load(appId: string): Promise<void> {
  if (loading) return loading;
  loading = new Promise<void>((resolve, reject) => {
    const init = () => {
      window.FB?.init({
        appId,
        autoLogAppEvents: true,
        xfbml: true,
        version: FACEBOOK_SDK_VERSION,
      });
      resolve();
    };
    if (window.FB) return init();

    window.fbAsyncInit = init;
    const script = document.createElement("script");
    script.src = FACEBOOK_SDK_URL;
    script.async = true;
    script.defer = true;
    script.crossOrigin = "anonymous";
    script.onerror = () => {
      loading = null; // allow a retry
      script.remove();
      reject(new SignupSdkError("load"));
    };
    document.body.appendChild(script);
  });
  return loading;
}

export const realSignupSdk: SignupSdk = {
  load,

  login: (options) =>
    new Promise((resolve, reject) => {
      const fb = window.FB;
      if (!fb) return reject(new SignupSdkError("notReady"));
      fb.login((response) => {
        const code = response.authResponse?.code;
        if (response.status === "connected" && code) resolve({ code });
        else reject(new SignupSdkError("cancelled"));
      }, options);
    }),

  subscribe: (listener) => {
    const onMessage = (event: MessageEvent<unknown>) => {
      if (!isMetaOrigin(event.origin)) return;
      const parsed = parseMetaEvent(event.data);
      if (parsed) listener(parsed);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  },
};
