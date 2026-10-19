// Campaign status → how it looks and which actions it allows (warcs CampaignCard + mapper).
// The only place that knows statuses: the list, the preview and any later screen read from here.

export type CampaignAction =
  | "preview"
  | "edit"
  | "clone"
  | "delete"
  | "pause"
  | "resume"
  | "stop"
  | "cancel"
  | "reschedule"
  | "report";

export type CampaignStatusKey =
  | "created"
  | "draft"
  | "tested"
  | "scheduled"
  | "running"
  | "paused"
  | "completed"
  | "stopped"
  | "cancelled"
  | "failed"
  | "pending"
  | "rejected"
  | "other";

/** API status text (any case / spelling warcs saw) → one key. */
const ALIASES: Record<string, CampaignStatusKey> = {
  // "created": the name was checked, nothing saved yet (warcs mapper: its own "Created").
  created: "created",
  draft: "draft",
  tested: "tested",
  scheduled: "scheduled",
  running: "running",
  "in progress": "running",
  inprogress: "running",
  paused: "paused",
  completed: "completed",
  stopped: "stopped",
  cancelled: "cancelled",
  canceled: "cancelled",
  failed: "failed",
  retried: "failed",
  pending: "pending",
  approved: "scheduled",
  rejected: "rejected",
};

export const campaignStatusKey = (
  status: string | undefined,
): CampaignStatusKey => ALIASES[(status ?? "").trim().toLowerCase()] ?? "other";

/** Actions per status, in the order they are offered (warcs CampaignCard; Report = anything that has sent messages). */
const ACTIONS: Record<CampaignStatusKey, CampaignAction[]> = {
  created: ["edit", "clone", "delete"],
  draft: ["edit", "clone", "delete"],
  tested: ["edit", "preview", "clone", "delete"],
  pending: ["edit", "preview", "clone"],
  rejected: ["edit", "preview", "clone"],
  scheduled: ["preview", "reschedule", "cancel", "clone"],
  running: ["preview", "pause", "report", "stop", "clone"],
  paused: ["preview", "resume", "report", "stop", "clone"],
  completed: ["report", "preview", "clone"],
  stopped: ["report", "preview", "clone"],
  cancelled: ["preview", "clone"],
  failed: ["report", "preview", "clone"],
  other: ["preview", "clone"],
};

export const campaignActionsFor = (
  status: string | undefined,
): CampaignAction[] => ACTIONS[campaignStatusKey(status)];

/** Colour family per status, one each (the UI maps it to its tones: Chip, dots, rails). */
export type CampaignStatusTone =
  | "neutral"
  | "slate"
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "purple"
  | "teal"
  | "indigo"
  | "pink"
  | "cyan"
  | "rose"
  | "lime"
  | "brown";
export const CAMPAIGN_STATUS_TONES: Record<
  CampaignStatusKey,
  CampaignStatusTone
> = {
  // One clearly different hue each.
  created: "lime",
  draft: "neutral",
  tested: "cyan",
  pending: "indigo",
  rejected: "pink",
  scheduled: "info",
  running: "brand",
  paused: "warning",
  completed: "success",
  stopped: "brown",
  cancelled: "purple",
  failed: "danger",
  other: "teal",
};

/** Order of the status filter (most actionable first). */
export const CAMPAIGN_STATUS_ORDER: CampaignStatusKey[] = [
  "running",
  "scheduled",
  "paused",
  "created",
  "draft",
  "tested",
  "pending",
  "rejected",
  "completed",
  "stopped",
  "cancelled",
  "failed",
  "other",
];
