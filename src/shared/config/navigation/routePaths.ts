/** Every URL in the app. Change a path here and the router, sidebar and navbar follow. */
export const ROUTE_PATHS = {
  root: "/",
  embeddedSignup: "/embedded-signup",
  template: "/template",
  templateRcs: "/template/rcs",
  templateRcsCreate: "/template/rcs/create",
  /** Route pattern; build real links with `rcsTemplateEditPath(id)`. */
  templateRcsEdit: "/template/rcs/:id/edit",
  templateWhatsapp: "/template/whatsapp",
  templateWhatsappCreate: "/template/whatsapp/create",
  /** Route pattern; build real links with `waTemplateEditPath(id)`. */
  templateWhatsappEdit: "/template/whatsapp/:id/edit",
  campaign: "/campaign",
  campaignCreate: "/campaign/create",
  /** Route patterns; build real links with `campaignEditPath(id)` / `campaignClonePath(id)`. */
  campaignEdit: "/campaign/:id/edit",
  campaignClone: "/campaign/:id/clone",
  campaignReschedule: "/campaign/:id/reschedule",
  campaignPreview: "/campaign/:id/preview",
  campaignReport: "/campaign/:id/report",
} as const;

export type RoutePath = (typeof ROUTE_PATHS)[keyof typeof ROUTE_PATHS];

export const rcsTemplateEditPath = (id: number | string) =>
  ROUTE_PATHS.templateRcsEdit.replace(":id", String(id));

/** First page a user lands on. */
export const DEFAULT_ROUTE = ROUTE_PATHS.embeddedSignup;
export const waTemplateEditPath = (id: number | string) =>
  ROUTE_PATHS.templateWhatsappEdit.replace(":id", String(id));
export const campaignEditPath = (id: string) =>
  ROUTE_PATHS.campaignEdit.replace(":id", encodeURIComponent(id));
export const campaignClonePath = (id: string) =>
  ROUTE_PATHS.campaignClone.replace(":id", encodeURIComponent(id));
export const campaignPreviewPath = (id: string) =>
  ROUTE_PATHS.campaignPreview.replace(":id", encodeURIComponent(id));
export const campaignReschedulePath = (id: string) =>
  ROUTE_PATHS.campaignReschedule.replace(":id", encodeURIComponent(id));
export const campaignReportPath = (id: string) =>
  ROUTE_PATHS.campaignReport.replace(":id", encodeURIComponent(id));
