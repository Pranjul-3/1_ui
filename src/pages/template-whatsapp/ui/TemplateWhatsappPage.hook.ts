import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { WA_LIST_TEXT as T } from "@/shared/config/constants";
import { ROUTE_PATHS, waTemplateEditPath } from "@/shared/config/navigation";
import { CURRENT_TUC_ID, getUpdateBy } from "@/shared/config/session";
import { isApiError } from "@/shared/api/core";
import {
  useDeleteWaTemplate,
  useSyncWaTemplates,
  useWaTemplateList,
  type WaCategory,
  type WaDeleteErrorDetails,
  type WaSortColumn,
  type WaTemplateListItem,
  type WaTemplateListRequest,
  type WaTemplateStatus,
} from "@/shared/api/wa-template";
import { useWabaOptions } from "@/shared/api/waba-details";
import { useSelectedWaba, useToast } from "@/shared/slices";
import { DEFAULT_PAGE_SIZE } from "@/shared/ui/reusablecomponent/table/config/constants";
import { waTemplateColumns } from "./waTemplateColumns";

const SORT_COLUMNS: WaSortColumn[] = [
  "template_name",
  "status",
  "created_on",
  "updated_on",
  "category",
  "language",
  "quality_rating",
];
const isSortColumn = (key: string): key is WaSortColumn =>
  (SORT_COLUMNS as string[]).includes(key);
const CATEGORIES: WaCategory[] = ["MARKETING", "UTILITY", "AUTHENTICATION"];

const isDeleteDetails = (value: unknown): value is WaDeleteErrorDetails =>
  typeof value === "object" && value !== null;

/** warcs delete error texts (active campaigns get their own message). */
function deleteErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    const details = isDeleteDetails(error.details) ? error.details : undefined;
    const campaigns = details?.active_campaigns?.length ?? 0;
    if (campaigns > 0) return T.deleteBlockedByCampaigns(campaigns);
    return T.deleteFailed(details?.message ?? error.message);
  }
  return T.deleteFailedGeneric;
}

export function useTemplateWhatsappPage() {
  const navigate = useNavigate();
  const toast = useToast();

  /* ---------- WABA (shared with the editor) ---------- */
  const wabas = useWabaOptions(CURRENT_TUC_ID);
  const [wabaId, setWabaId] = useSelectedWaba();
  // Like warcs: keep the chosen WABA when it still exists, else pick the first one.
  useEffect(() => {
    if (!wabas.ids) return;
    if (!wabaId || !wabas.ids.includes(wabaId)) setWabaId(wabas.ids[0] ?? null);
  }, [wabas.ids, wabaId, setWabaId]);

  /* ---------- server-side list state ---------- */
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [sort, setSort] = useState<{ column: WaSortColumn; isAsc: boolean }>({
    column: "updated_on",
    isAsc: false,
  });
  const [filters, setFilters] = useState<Record<string, string>>({});

  const request = useMemo<WaTemplateListRequest | undefined>(() => {
    if (!wabaId) return undefined;
    const category = filters.category as WaCategory | undefined;
    const statuses = (filters.status ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean) as WaTemplateStatus[];
    return {
      bot_id: wabaId,
      limit: pageSize,
      page_no: page,
      sort_by_column: sort.column,
      is_asc: sort.isAsc,
      ...(filters.template_name
        ? { template_name: filters.template_name }
        : {}),
      ...(filters.language ? { language: filters.language } : {}),
      ...(category && CATEGORIES.includes(category) ? { category } : {}),
      ...(filters.quality_rating
        ? { quality_rating: filters.quality_rating }
        : {}),
      ...(statuses.length ? { status: statuses } : {}),
    };
  }, [wabaId, page, pageSize, sort, filters]);

  const list = useWaTemplateList(request);

  /* ---------- row actions (edit + delete only) ---------- */
  const [toDelete, setToDelete] = useState<WaTemplateListItem | null>(null);
  const deleteMutation = useDeleteWaTemplate();
  const syncMutation = useSyncWaTemplates();

  const columns = useMemo(
    () =>
      waTemplateColumns({
        onEdit: (row) => navigate(waTemplateEditPath(row.id)),
        onDelete: setToDelete,
      }),
    [navigate],
  );

  return {
    wabaOptions: wabas.options,
    wabaId,
    selectWaba: (id: string | null) => {
      setWabaId(id);
      // A new WABA starts from page 1 with no filters (warcs handleWabaIdChange).
      setPage(1);
      setFilters({});
      setSort({ column: "updated_on", isAsc: false });
    },
    isWabaLoading: wabas.isPending,
    hasWabas: (wabas.ids?.length ?? 0) > 0,
    /** No WABA at all: the table says so and Create is disabled. */
    noWabas: !wabas.isPending && (wabas.ids?.length ?? 0) === 0,
    rows: list.data?.data ?? [],
    isLoading: wabas.isPending || (!!request && list.isPending),
    hasSelection: !!request,
    columns,
    create: () => navigate(ROUTE_PATHS.templateWhatsappCreate),
    pagination: {
      currentPage: page,
      pageSize,
      totalRecords: list.data?.page_details.total_count ?? 0,
      onPageChange: setPage,
      onPageSizeChange: (size: number) => {
        setPageSize(size);
        setPage(1);
      },
    },
    sorting: {
      sortColumn: sort.column,
      sortDirection: sort.isAsc ? ("asc" as const) : ("desc" as const),
      onSortChange: (column: string, direction: "asc" | "desc") => {
        if (isSortColumn(column))
          setSort({ column, isAsc: direction === "asc" });
      },
    },
    filtering: {
      onFilterChange: (next: Record<string, string>) => {
        setFilters(next);
        setPage(1);
      },
    },
    /** Sync this WABA's templates with Meta, then only the list reloads (warcs handleSync). */
    sync: async () => {
      if (!wabaId) return;
      try {
        const result = await syncMutation.mutateAsync({ params: { wabaId } });
        toast.success(T.synced(result.synced_count));
        (result.errors ?? []).forEach((e) =>
          toast.warning(T.syncTemplateError(e.template_id, e.error)),
        );
      } catch (error) {
        toast.error(
          isApiError(error) && error.message ? error.message : T.syncFailed,
        );
      }
    },
    isSyncing: syncMutation.isPending,
    toDelete,
    closeDelete: () => setToDelete(null),
    confirmDelete: async () => {
      if (!toDelete) return;
      try {
        await deleteMutation.mutateAsync({
          body: { id: Number(toDelete.id), update_by: getUpdateBy() },
        });
        toast.success(T.deleted);
      } catch (error) {
        toast.error(deleteErrorMessage(error));
      }
    },
  };
}
