/** Labels for every sidebar item, navbar tab and breadcrumb. One place to rename a section. */
export const NAV_LABELS = {
  home: "Home",
  embeddedSignup: "Embedded SignUp",
  template: "Template",
  templateRcs: "RCS",
  templateRcsCreate: "Create",
  templateRcsEdit: (id: string) => `Edit #${id}`,
  templateWhatsapp: "WhatsApp",
  templateWhatsappCreate: "Create",
  templateWhatsappEdit: (id: string) => `Edit #${id}`,
  campaign: "Campaign",
  campaignCreate: "Create",
  campaignEdit: "Edit",
  campaignClone: "Clone",
  campaignReschedule: "Reschedule",
  campaignPreview: "Preview",
  campaignReport: "Report",
} as const;
