import { useEffect, useState } from "react";
import { CAMPAIGN_LIST_TEXT as T } from "@/shared/config/constants";
import { campaignStatusKey, type CampaignStatusKey } from "@/entities/campaign";
import { JUST_NOW_SECONDS, LIVE_CLOCK_MS } from "./campaignList.config";
import type { CampaignRowView } from "./rowView";

/** Statuses that change on the server by themselves: while one is listed, the list refreshes. */
export const LIVE_STATUSES: readonly CampaignStatusKey[] = [
  "running",
  "scheduled",
];
export const isLive = (status: string | undefined) =>
  LIVE_STATUSES.includes(campaignStatusKey(status));

/** "just now" / "20 s ago" / "3 min ago". */
export const agoText = (updatedAt: number, now: number) => {
  const seconds = Math.max(0, Math.round((now - updatedAt) / 1000));
  if (seconds <= JUST_NOW_SECONDS) return T.live.justNow;
  return seconds < 60
    ? T.live.seconds(seconds)
    : T.live.minutes(Math.floor(seconds / 60));
};

/** Wall clock that ticks while `on` (re-words "updated … ago"). */
export function useNow(on: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    const id = window.setInterval(() => setNow(Date.now()), LIVE_CLOCK_MS);
    return () => window.clearInterval(id);
  }, [on]);
  return now;
}

/**
 * The rows on screen, in their order, as they were when the view was built (first load, a filter /
 * search / channel change, or "Show"). Automatic refreshes update these rows in place but never add,
 * move or drop one by themselves, so nothing jumps under the user.
 */
interface Snapshot {
  ids: string[];
  statuses: Record<string, CampaignStatusKey>;
}
const snapshotOf = (rows: CampaignRowView[]): Snapshot => ({
  ids: rows.map((v) => v.id),
  statuses: Object.fromEntries(rows.map((v) => [v.id, v.status])),
});

export interface LiveViewChange {
  view: CampaignRowView;
  from: CampaignStatusKey;
  /** The page it is on now. */
  page: number;
}

/**
 * The live view of the list: which rows are shown (frozen, see Snapshot), the campaigns waiting behind
 * "Show", the rows whose status changed (with their page) and the ones "Show" just brought in.
 * Paging, selection and dialogs stay with the page.
 */
export function useLiveCampaignView({
  filtered,
  byId,
  pageSize,
  ready,
}: {
  /** What the filters match now (latest data). */
  filtered: CampaignRowView[];
  byId: ReadonlyMap<string, CampaignRowView>;
  pageSize: number;
  /** The data has settled: the view may be frozen (a cached list is refreshed first). */
  ready: boolean;
}) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  // Taken while rendering once the data has settled (React's pattern for state that follows data).
  if (snapshot === null && ready) setSnapshot(snapshotOf(filtered));
  // Status the user has seen per campaign (opening its details marks a change as seen).
  const [seen, setSeen] = useState<Record<string, CampaignStatusKey>>({});
  // Unseen changes kept across "Show" (which rebuilds the view): status each row had before.
  const [carried, setCarried] = useState<Record<string, CampaignStatusKey>>({});
  // Campaigns "Show" just brought in (highlighted until the page changes or the view is rebuilt).
  const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());

  // Each shown row with its latest data; a campaign deleted meanwhile drops out.
  const shown = snapshot
    ? snapshot.ids.flatMap((id) => byId.get(id) ?? [])
    : filtered;
  const inSnapshot = new Set(snapshot?.ids);
  const arrived = snapshot ? filtered.filter((v) => !inSnapshot.has(v.id)) : [];

  /** Status a shown row had when the user last looked (seen > carried over a Show > when shown). */
  const beforeOf = (v: CampaignRowView) =>
    seen[v.id] ?? carried[v.id] ?? snapshot?.statuses[v.id] ?? v.status;
  const changes: LiveViewChange[] = shown.flatMap((v, index) => {
    const from = beforeOf(v);
    return from === v.status
      ? []
      : [{ view: v, from, page: Math.floor(index / pageSize) + 1 }];
  });

  return {
    shown,
    /** Campaigns that arrived (or now match) since the view was built; "Show" brings them in. */
    newCount: arrived.length,
    changes,
    isChanged: (v: CampaignRowView) => beforeOf(v) !== v.status,
    isFresh: (id: string) => fresh.has(id),
    /** Filters changed: a new view, and its change list starts over. */
    restart: () => {
      setCarried({});
      setFresh(new Set());
      setSnapshot(null);
    },
    /** "Show": a new view with what arrived (marked), keeping the unseen changes (rows may move pages). */
    showNew: () => {
      setCarried((prev) => ({
        ...prev,
        ...Object.fromEntries(changes.map((c) => [c.view.id, c.from])),
      }));
      setFresh(new Set(arrived.map((v) => v.id)));
      setSnapshot(null);
    },
    markSeen: (id: string, status: CampaignStatusKey) =>
      setSeen((prev) => ({ ...prev, [id]: status })),
    clearFresh: () => setFresh(new Set()),
  };
}
