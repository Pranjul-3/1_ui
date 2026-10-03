import type { MetaSessionEvent } from "../metaEvents";
import type { FacebookLoginOptions } from "./facebook.types";

/** What the signup flow needs from Meta; implemented by the real SDK and by a dummy one. */
export interface SignupSdk {
  load: (appId: string) => Promise<void>;
  /**
   * Opens the Meta popup. MUST be called directly inside the click handler (no await before it),
   * otherwise browsers block the popup. Resolves with the auth code.
   */
  login: (options: FacebookLoginOptions) => Promise<{ code: string }>;
  /** Meta session events; returns an unsubscribe function. */
  subscribe: (listener: (event: MetaSessionEvent) => void) => () => void;
}

export class SignupSdkError extends Error {
  readonly reason: "load" | "notReady" | "cancelled";
  constructor(reason: SignupSdkError["reason"]) {
    super(reason);
    this.name = "SignupSdkError";
    this.reason = reason;
  }
}
