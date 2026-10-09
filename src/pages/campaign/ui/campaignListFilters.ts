import type { CampaignStatusKey } from "@/entities/campaign";
import type { CampaignRowView, ChannelKey } from "./rowView";

export type ChannelFilter = ChannelKey | "all";
export type StatusFilter = CampaignStatusKey | "all";

export interface ListFilters {
  search: string;
  channel: ChannelFilter;
  statuses: StatusFilter[];
}

/** Search + channel (the status counts are taken after these). */
export const matchesSearchAndChannel = (v: CampaignRowView, f: ListFilters) => {
  const q = f.search.trim().toLowerCase();
  return (
    (f.channel === "all" || v.channel === f.channel) &&
    (!q ||
      v.title.toLowerCase().includes(q) ||
      v.template.toLowerCase().includes(q))
  );
};

/** Search + channel + status: what the list shows. */
export const matchesFilters = (v: CampaignRowView, f: ListFilters) =>
  matchesSearchAndChannel(v, f) &&
  (f.statuses.length === 0 || f.statuses.includes(v.status));
