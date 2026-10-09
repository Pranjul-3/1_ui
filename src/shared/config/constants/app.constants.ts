export const APP_NAME = "Relaycast";

/** Shown when something in the app breaks (error boundary). Never shows the technical error. */
export const ERROR_PAGE_TEXT = {
  title: "Sorry — it's not you, it's us.",
  message:
    "Something went wrong on our side. Please try again; if it keeps happening, let us know.",
  reload: "Try again",
  home: "Go to home",
} as const;
