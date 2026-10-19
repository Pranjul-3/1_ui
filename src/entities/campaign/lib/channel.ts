import type { CampaignDetail } from "@/shared/api/campaign";
import type { ChannelKey } from "@/entities/channel";

/** Which channel a saved campaign sends on: the template says so, else the sender tells. */
export function channelOf(row: CampaignDetail): ChannelKey | null {
  const named = (row.template.channel ?? "").toLowerCase();
  if (named === "whatsapp" || named === "rcs") return named;
  if (row.sender.waba_id) return "whatsapp";
  if (row.sender.sender_profile) return "rcs";
  return null;
}
