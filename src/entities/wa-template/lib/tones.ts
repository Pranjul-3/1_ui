import { lookupByLabel } from "@/shared/lib";
import type { ChipTone } from "@/shared/ui/reusablecomponent";

// WhatsApp template status / category → chip colour (one colour per status, as Meta has 12).

const STATUS_TONES: Record<string, ChipTone> = {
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
};

const CATEGORY_TONES: Record<string, ChipTone> = {
  marketing: "purple",
  utility: "brand",
  authentication: "teal",
};

/** "APPROVED" / "In appeal" → its tone (unknown → neutral). */
export const waStatusTone = (status: string): ChipTone =>
  lookupByLabel(STATUS_TONES, status, "neutral");

/** "MARKETING" / "Utility" → its tone (unknown → neutral). */
export const waCategoryTone = (category: string): ChipTone =>
  lookupByLabel(CATEGORY_TONES, category, "neutral");
