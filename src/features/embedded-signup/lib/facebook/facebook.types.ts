// Facebook JS SDK (typed subset used by embedded signup).

export type FacebookStatus = "connected" | "not_authorized" | "unknown";

export interface FacebookInitConfig {
  appId: string;
  cookie?: boolean;
  xfbml?: boolean;
  version: string;
  autoLogAppEvents?: boolean;
}

export interface FacebookLoginResponse {
  status: FacebookStatus;
  authResponse?: {
    code: string;
    expiresIn: number;
    grantedScopes?: string;
    userID: string;
  };
}

export interface EmbeddedSignupExtras {
  /** `{}` for BSP providers, otherwise `{ solutionID }`. */
  setup: { solutionID?: string };
  featureType: string;
  sessionInfoVersion: string;
}

export interface FacebookLoginOptions {
  config_id: string;
  response_type: "code";
  override_default_response_type: boolean;
  extras: EmbeddedSignupExtras;
}

export interface FacebookSDK {
  init: (config: FacebookInitConfig) => void;
  login: (
    callback: (response: FacebookLoginResponse) => void,
    options: FacebookLoginOptions,
  ) => void;
}

declare global {
  interface Window {
    fbAsyncInit?: () => void;
    FB?: FacebookSDK;
  }
}
