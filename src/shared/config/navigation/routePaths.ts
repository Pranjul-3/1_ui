/** Every URL in the app. Change a path here and the router, sidebar and navbar follow. */
export const ROUTE_PATHS = {
  root: "/",
  embeddedSignup: "/embedded-signup",
  template: "/template",
  templateRcs: "/template/rcs",
  templateWhatsapp: "/template/whatsapp",
  campaign: "/campaign",
} as const;

export type RoutePath = (typeof ROUTE_PATHS)[keyof typeof ROUTE_PATHS];

/** First page a user lands on. */
export const DEFAULT_ROUTE = ROUTE_PATHS.embeddedSignup;
