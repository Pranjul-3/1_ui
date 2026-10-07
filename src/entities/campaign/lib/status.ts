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
  | "reschedule";

export type CampaignStatusKey =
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
  draft: "draft",
  created: "draft",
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

/** Actions per status, in the order they are offered (warcs CampaignCard; Report is not ported). */
const ACTIONS: Record<CampaignStatusKey, CampaignAction[]> = {
  draft: ["edit", "clone", "delete"],
  tested: ["edit", "preview", "clone", "delete"],
  pending: ["edit", "preview", "clone"],
  rejected: ["edit", "preview", "clone"],
  scheduled: ["preview", "reschedule", "cancel", "clone"],
  running: ["preview", "pause", "stop", "clone"],
  paused: ["preview", "resume", "stop", "clone"],
  completed: ["preview", "clone"],
  stopped: ["preview", "clone"],
  cancelled: ["preview", "clone"],
  failed: ["preview", "clone"],
  other: ["preview", "clone"],
};

export const campaignActionsFor = (
  status: string | undefined,
): CampaignAction[] => ACTIONS[campaignStatusKey(status)];

/** Colour family per status (the UI maps it to its tones). */
export type CampaignStatusTone =
  "neutral" | "info" | "success" | "warning" | "danger" | "brand";
export const CAMPAIGN_STATUS_TONES: Record<
  CampaignStatusKey,
  CampaignStatusTone
> = {
  draft: "neutral",
  tested: "info",
  pending: "warning",
  rejected: "danger",
  scheduled: "info",
  running: "brand",
  paused: "warning",
  completed: "success",
  stopped: "danger",
  cancelled: "neutral",
  failed: "danger",
  other: "neutral",
};

/** Order of the status filter (most actionable first). */
export const CAMPAIGN_STATUS_ORDER: CampaignStatusKey[] = [
  "running",
  "scheduled",
  "paused",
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
