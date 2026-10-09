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
import { useToast } from "@/shared/slices";
import {
  CAMPAIGN_STATUS_ORDER,
  type CampaignAction,
  type CampaignStatusKey,
} from "@/entities/campaign";
import { PAGE_SIZE } from "./campaignList.config";
import { toRowView, type ChannelKey } from "./rowView";

export type ChannelFilter = ChannelKey | "all";
export type StatusFilter = CampaignStatusKey | "all";

/**
 * The campaign list: search + channel + status filters, the actions each status allows, and the dialogs
 * (preview, clone name, confirmations). Filters and open dialogs are view state, so they stay local.
 */
export function useCampaignPage() {
  const list = useCampaignList(CURRENT_TUC_ID);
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

  // Newest first; search and channel narrow the list, then the status counts are taken from it.
  const views = useMemo(
    () =>
      (list.data ?? [])
        .map(toRowView)
        .sort((a, b) => b.row.updated_on.localeCompare(a.row.updated_on)),
    [list.data],
  );
  const narrowed = useMemo(() => {
    const q = search.trim().toLowerCase();
    return views.filter(
      (v) =>
        (channel === "all" || v.channel === channel) &&
        (!q ||
          v.title.toLowerCase().includes(q) ||
          v.template.toLowerCase().includes(q)),
    );
  }, [views, search, channel]);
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

  // Any filter change goes back to page 1; a page past the end (e.g. after a delete) shows the last one.
  const resetPaging = () => setPage(1);
  const lastPage = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, lastPage);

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
    rows: filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    total: filtered.length,
    page: currentPage,
    pageSize,
    setPage,
    counts,
    allCount: narrowed.length,

    search,
    setSearch: (v: string) => {
      setSearch(v);
      resetPaging();
    },
    channel,
    setChannel: (c: ChannelFilter) => {
      setChannel(c);
      resetPaging();
    },
    statuses,
    setStatuses: (s: StatusFilter[]) => {
      setStatuses(s);
      resetPaging();
    },

    create: () => navigate(ROUTE_PATHS.campaignCreate),
    run,
    /** True while an action of this campaign is still running. */
    isBusy: (campaignId: string) => campaignId === busyId,

    selectedId,
    /** The selected campaign (from the loaded list, so it follows status changes). */
    selected: views.find((v) => v.id === selectedId) ?? null,
    select: (id: string) => setSelectedId((cur) => (cur === id ? null : id)),
    closeDetails: () => setSelectedId(null),

    cloneSource,
    closeClone: () => setCloneSource(null),
    cloned: (newCampaignId: string) => {
      setCloneSource(null);
      navigate(campaignClonePath(newCampaignId));
    },

    pending,
    closePending: () => setPending(null),
    confirmPending: () => {
      if (!pending) return;
      const { action, row } = pending;
      statusAction.mutate(
        {
          action,
          tucId: CURRENT_TUC_ID,
          campaignId: row.campaign_id,
          updateBy: getUpdateBy(),
        },
        {
          onSuccess: () => toast.success(T.done[action]),
          onError: (e) => toast.error(e.message || T.actionFailed),
          onSettled: () => setPending(null),
        },
      );
    },
    isActing: statusAction.isPending,

    toDelete,
    closeDelete: () => setToDelete(null),
    confirmDelete: () => {
      if (!toDelete) return;
      remove.mutate(
        { campaign_id: toDelete.campaign_id, update_by: getUpdateBy() },
        {
          onSuccess: () => toast.success(T.deleted),
          onError: () => toast.error(T.deleteFailed),
          onSettled: () => setToDelete(null),
        },
      );
    },
    isDeleting: remove.isPending,
  };
}

export type CampaignPageState = ReturnType<typeof useCampaignPage>;
