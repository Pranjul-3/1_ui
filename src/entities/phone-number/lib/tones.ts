import { lookupByLabel } from "@/shared/lib";
import type { ChipTone } from "@/shared/ui/reusablecomponent";

// WhatsApp phone number quality / status (Meta) → chip colour.

const QUALITY_TONES: Record<string, ChipTone> = {
  green: "success",
  yellow: "warning",
  red: "danger",
};

const STATUS_TONES: Record<string, ChipTone> = {
  connected: "success",
  disconnected: "danger",
  banned: "rose",
  restricted: "pink",
  migrated: "info",
  deleted: "slate",
  "not verified": "brown",
  pending: "warning",
  flagged: "rose",
};

/** "GREEN" / "yellow" → its tone (unknown → neutral). */
export const phoneQualityTone = (quality: string): ChipTone =>
  lookupByLabel(QUALITY_TONES, quality, "neutral");

/** "CONNECTED" / "Not verified" → its tone (unknown → neutral). */
export const phoneStatusTone = (status: string): ChipTone =>
  lookupByLabel(STATUS_TONES, status, "neutral");
