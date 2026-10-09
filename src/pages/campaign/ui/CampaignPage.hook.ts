import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { CAMPAIGN_LIST_TEXT as T } from "@/shared/config/constants";
import {
  useCampaignList,
  useCampaignStatusAction,
  useDeleteCampaign,
  type CampaignDetail,
  type CampaignStatusAction,
} from "@/shared/api/campaign";
import {
  ROUTE_PATHS,
  campaignClonePath,
  campaignEditPath,
  campaignPreviewPath,
  campaignReschedulePath,
} from "@/shared/config/navigation";
import { CURRENT_TUC_ID, getUpdateBy } from "@/shared/config/session";
import { isApiError } from "@/shared/api/core";
import { useToast } from "@/shared/slices";
import {
  CAMPAIGN_STATUS_ORDER,
  campaignActionsFor,
  type CampaignAction,
  type CampaignStatusKey,
} from "@/entities/campaign";
import { LIVE_REFRESH_MS, PAGE_SIZE } from "./campaignList.config";
import { toRowView } from "./rowView";
import {
  matchesFilters,
  matchesSearchAndChannel,
  type ChannelFilter,
  type ListFilters,
  type StatusFilter,
} from "./campaignListFilters";
import {
  LIVE_STATUSES,
  agoText,
  isLive,
  useLiveCampaignView,
  useNow,
} from "./useLiveCampaignView";

export type { ChannelFilter, StatusFilter } from "./campaignListFilters";

/**
 * The campaign list: search + channel + status filters, the actions each status allows, and the dialogs
 * (preview, clone name, confirmations). Filters and open dialogs are view state, so they stay local.
 */
export function useCampaignPage() {
  // Re-fetched every LIVE_REFRESH_MS while a campaign is running or scheduled (paused when the tab is hidden).
  const list = useCampaignList(CURRENT_TUC_ID, {
    refreshEvery: (rows) =>
      rows?.some((r) => isLive(r.campaign_status)) ? LIVE_REFRESH_MS : false,
  });
  const remove = useDeleteCampaign();
  const statusAction = useCampaignStatusAction();
  const toast = useToast();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [channel, setChannel] = useState<ChannelFilter>("all");
  // Picked statuses (several at once); none picked = all.
  const [statuses, setStatuses] = useState<StatusFilter[]>([]);
  // Client-side pages (1-based).
  const [page, setPage] = useState(1);
  const pageSize = PAGE_SIZE;
  // The campaign shown in the details panel (by id).
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [cloneSource, setCloneSource] = useState<CampaignDetail | null>(null);
  const [toDelete, setToDelete] = useState<CampaignDetail | null>(null);
  const [pending, setPending] = useState<{
    action: CampaignStatusAction;
    row: CampaignDetail;
  } | null>(null);

  // Newest created first (a status change never moves a row; only new campaigns go on top). Ties by id,
  // so the order is always the same. Search and channel narrow the list, then the status counts follow.
  const views = useMemo(
    () =>
      (list.data ?? [])
        .map(toRowView)
        .sort(
          (a, b) =>
            b.row.created_on.localeCompare(a.row.created_on) ||
            b.id.localeCompare(a.id),
        ),
    [list.data],
  );
  const narrowed = useMemo(
    () =>
      views.filter((v) =>
        matchesSearchAndChannel(v, { search, channel, statuses: [] }),
      ),
    [views, search, channel],
  );
  const counts = useMemo(() => {
    const byStatus = new Map<CampaignStatusKey, number>();
    narrowed.forEach((v) =>
      byStatus.set(v.status, (byStatus.get(v.status) ?? 0) + 1),
    );
    return CAMPAIGN_STATUS_ORDER.filter((s) => byStatus.has(s)).map((s) => ({
      status: s,
      count: byStatus.get(s) ?? 0,
    }));
  }, [narrowed]);
  const filtered =
    statuses.length === 0
      ? narrowed
      : narrowed.filter((v) => statuses.includes(v.status));

  const byId = useMemo(() => new Map(views.map((v) => [v.id, v])), [views]);
  // The live view: frozen rows, new campaigns behind "Show", status changes (useLiveCampaignView).
  const liveView = useLiveCampaignView({
    filtered,
    byId,
    pageSize,
    ready: !!list.data && !list.isFetching,
  });
  const { shown, changes } = liveView;

  // Any filter change goes back to page 1 and rebuilds the view (its change list starts over too);
  // a page past the end shows the last one.
  // The open details close when the new filters leave that campaign out of the list (else it stays).
  const resetPaging = (next: ListFilters) => {
    setPage(1);
    liveView.restart();
    const open = selectedId ? byId.get(selectedId) : undefined;
    if (open && !matchesFilters(open, next)) setSelectedId(null);
  };
  const lastPage = Math.max(1, Math.ceil(shown.length / pageSize));
  const currentPage = Math.min(page, lastPage);

  // "Live · updated 20 s ago" while something can change by itself.
  const live = views.some((v) => LIVE_STATUSES.includes(v.status));
  const now = useNow(live);
  const ago = list.dataUpdatedAt
    ? agoText(list.dataUpdatedAt, Math.max(now, list.dataUpdatedAt))
    : T.live.justNow;
  const liveText =
    list.isRefetchError && list.data
      ? T.live.failed(ago)
      : live
        ? T.live.on(ago)
        : T.live.idle;

  // The campaign a status change or delete is still running for: its actions wait until that answers,
  // so e.g. Cancel can't race a Pause that hasn't come back yet.
  const busyId = statusAction.isPending
    ? (statusAction.variables?.campaignId ?? null)
    : remove.isPending
      ? (remove.variables?.campaign_id ?? null)
      : null;

  const run = (action: CampaignAction, row: CampaignDetail) => {
    if (row.campaign_id === busyId) return;
    switch (action) {
      case "preview":
        return navigate(campaignPreviewPath(row.campaign_id));
      case "edit":
        return navigate(campaignEditPath(row.campaign_id));
      case "reschedule":
        return navigate(campaignReschedulePath(row.campaign_id));
      case "clone":
        return setCloneSource(row);
      case "delete":
        return setToDelete(row);
      default:
        return setPending({ action, row });
    }
  };

  return {
    isLoading: list.isLoading,
    loadFailed: list.isError,
    hasAny: views.length > 0,
    rows: shown
      .slice((currentPage - 1) * pageSize, currentPage * pageSize)
      .map((v) => {
        return {
          view: v,
          /** Its status changed since it was shown (until its details are opened). */
          changed: liveView.isChanged(v),
          /** Just brought in by "Show". */
          fresh: liveView.isFresh(v.id),
          /** It no longer matches the status filter (stays until the view is rebuilt). */
          leftFilter: statuses.length > 0 && !statuses.includes(v.status),
        };
      }),
    total: shown.length,
    liveText,
    isLive: live && !list.isRefetchError,
    liveFailed: list.isRefetchError && !!list.data,
    /** Campaigns that arrived (or now match) since the view was built; "Show" brings them in. */
    newCount: liveView.newCount,
    showNew: () => {
      liveView.showNew();
      setPage(1);
    },
    /** "on" (refreshing by itself), "idle" (nothing running / scheduled), "failed" (last refresh failed). */
    liveState: (list.isRefetchError && list.data
      ? "failed"
      : live
        ? "on"
        : "idle") as "on" | "idle" | "failed",
    /** Shown rows whose status changed: name, from → to, and the page it is on now. */
    changes: changes.map((c) => ({
      id: c.view.id,
      title: c.view.title,
      from: c.from,
      to: c.view.status,
      page: c.page,
    })),
    /** Jumps to a changed row: its page, its details, scrolled into view (marks it seen). */
    goToChange: (id: string) => {
      const change = changes.find((c) => c.view.id === id);
      if (!change) return;
      liveView.clearFresh();
      setPage(change.page);
      liveView.markSeen(id, change.view.status);
      setSelectedId(id);
      // After the page has rendered.
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() =>
          document
            .querySelector(`[data-campaign-id="${CSS.escape(id)}"]`)
            ?.scrollIntoView({ behavior: "smooth", block: "center" }),
        ),
      );
    },
    page: currentPage,
    pageSize,
    setPage: (n: number) => {
      liveView.clearFresh();
      setPage(n);
    },
    counts,
    allCount: narrowed.length,

    search,
    setSearch: (v: string) => {
      setSearch(v);
      resetPaging({ search: v, channel, statuses });
    },
    channel,
    setChannel: (c: ChannelFilter) => {
      setChannel(c);
      resetPaging({ search, channel: c, statuses });
    },
    statuses,
    setStatuses: (s: StatusFilter[]) => {
      setStatuses(s);
      resetPaging({ search, channel, statuses: s });
    },

    create: () => navigate(ROUTE_PATHS.campaignCreate),
    run,
    /** True while an action of this campaign is still running. */
    isBusy: (campaignId: string) => campaignId === busyId,

    selectedId,
    /** The selected campaign (from the loaded list, so it follows status changes). */
    selected: views.find((v) => v.id === selectedId) ?? null,
    select: (id: string) => {
      const v = byId.get(id);
      if (v) liveView.markSeen(id, v.status);
      setSelectedId((cur) => (cur === id ? null : id));
    },
    closeDetails: () => setSelectedId(null),

    cloneSource,
    closeClone: () => setCloneSource(null),
    cloned: (newCampaignId: string) => {
      setCloneSource(null);
      navigate(campaignClonePath(newCampaignId));
    },

    pending,
    /**
     * Set when the campaign changed while its confirmation was open (live refresh): e.g. Pause on a
     * campaign that has completed meanwhile. The dialog says so and can't be confirmed.
     */
    pendingBlocked: (() => {
      if (!pending) return undefined;
      const now = byId.get(pending.row.campaign_id);
      if (!now) return T.campaignGone;
      return campaignActionsFor(now.row.campaign_status).includes(
        pending.action,
      )
        ? undefined
        : T.actionUnavailable(T.statuses[now.status]);
    })(),
    closePending: () => setPending(null),
    // Async: the dialog keeps a loading Confirm (and can't be clicked twice) until the server answers.
    confirmPending: async () => {
      if (!pending) return;
      const { action, row } = pending;
      try {
        await statusAction.mutateAsync({
          action,
          tucId: CURRENT_TUC_ID,
          campaignId: row.campaign_id,
          updateBy: getUpdateBy(),
        });
        toast.success(T.done[action]);
      } catch (e) {
        toast.error((isApiError(e) && e.message) || T.actionFailed);
      } finally {
        setPending(null);
      }
    },
    isActing: statusAction.isPending,

    toDelete,
    closeDelete: () => setToDelete(null),
    confirmDelete: async () => {
      if (!toDelete) return;
      try {
        await remove.mutateAsync({
          campaign_id: toDelete.campaign_id,
          update_by: getUpdateBy(),
        });
        toast.success(T.deleted);
      } catch {
        toast.error(T.deleteFailed);
      } finally {
        setToDelete(null);
      }
    },
    isDeleting: remove.isPending,
  };
}

export type CampaignPageState = ReturnType<typeof useCampaignPage>;
