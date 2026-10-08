export const CHIP_TONES = [
  "neutral",
  "brand",
  "success",
  "warning",
  "danger",
  "info",
  "purple",
  "teal",
  "slate",
  "indigo",
  "pink",
  "cyan",
  "rose",
  "lime",
  "brown",
] as const;
export type ChipTone = (typeof CHIP_TONES)[number];

/**
 * Business labels -> colour tone, so pages never pick chip colours by hand.
 * Keys are lower-case. Add new statuses/categories here.
 */
export const CHIP_TONE_BY_LABEL: Record<string, ChipTone> = {
  // Message status
  sent: "info",
  delivered: "success",
  read: "success",
  failed: "danger",
  submitted: "warning",
  received: "brand",
  // Workflow status
  approved: "success",
  pending: "warning",
  rejected: "danger",
  paused: "warning",
  disabled: "danger",
  flagged: "danger",
  locked: "danger",
  "in appeal": "warning",
  "limit exceeded": "warning",
  "pending deletion": "warning",
  reinstated: "success",
  archived: "neutral",
  active: "success",
  inactive: "neutral",
  new: "success",
  edited: "warning",
  // Template / traffic category
  promotional: "warning",
  transactional: "purple",
  otp: "danger",
  marketing: "purple",
  utility: "brand",
  authentication: "teal",
  // Generic
  success: "success",
  warning: "warning",
  error: "danger",
};

export const getChipTone = (label: string, fallback: ChipTone = "neutral"): ChipTone =>
  CHIP_TONE_BY_LABEL[label.trim().toLowerCase()] ?? fallback;
