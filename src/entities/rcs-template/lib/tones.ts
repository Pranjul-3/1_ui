import { lookupByLabel } from "@/shared/lib";
import type { ChipTone } from "@/shared/ui/reusablecomponent";

// RCS template status / type → chip colour.

const STATUS_TONES: Record<string, ChipTone> = {
  approved: "success",
  pending: "warning",
  rejected: "danger",
};

const TYPE_TONES: Record<string, ChipTone> = {
  "text message": "teal",
  "rich card": "indigo",
  carousel: "pink",
};

/** "Approved" → its tone (unknown → neutral). */
export const rcsStatusTone = (status: string): ChipTone =>
  lookupByLabel(STATUS_TONES, status, "neutral");

/** Raw type ("text_message", "rich_card", "carousel") → its tone (unknown → neutral). */
export const rcsTypeTone = (type: string): ChipTone =>
  lookupByLabel(TYPE_TONES, type, "neutral");
