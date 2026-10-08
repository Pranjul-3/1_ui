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
  // Workflow / template status (WhatsApp has 12: one colour each)
  approved: "success",
  pending: "warning",
  rejected: "danger",
  paused: "brown",
  disabled: "slate",
  flagged: "rose",
  locked: "indigo",
  "in appeal": "cyan",
  "limit exceeded": "pink",
  "pending deletion": "purple",
  reinstated: "lime",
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
  // RCS template types
  "text message": "teal",
  "rich card stand alone": "indigo",
  "rich card carousel": "pink",
  // Phone number quality (Meta)
  green: "success",
  yellow: "warning",
  red: "danger",
  // Phone number status (Meta)
  connected: "success",
  disconnected: "danger",
  banned: "rose",
  restricted: "pink",
  migrated: "info",
  deleted: "slate",
  "not verified": "brown",
  // Generic
  success: "success",
  warning: "warning",
  error: "danger",
};

/** Label → tone; "_" counts as a space so raw API values match too (IN_APPEAL → "in appeal"). */
export const getChipTone = (
  label: string,
  fallback: ChipTone = "neutral",
): ChipTone =>
  CHIP_TONE_BY_LABEL[label.trim().toLowerCase().replace(/_/g, " ")] ?? fallback;
