import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { RCS_LIST_TEXT as T } from "@/shared/config/constants";
import { ROUTE_PATHS, rcsTemplateEditPath } from "@/shared/config/navigation";
import { CURRENT_TUC_ID, getUpdateBy } from "@/shared/config/session";
import {
  useDeleteRcsTemplate,
  useRcsTemplateList,
  type RcsListTemplateType,
  type RcsSortColumn,
  type RcsTemplateListItem,
  type RcsTemplateListRequest,
  type RcsTemplateStatus,
} from "@/shared/api/rcs-template";
import { DEFAULT_PAGE_SIZE } from "@/shared/ui/reusablecomponent/table/config/constants";
import { useToast } from "@/shared/slices";
import { isApiError } from "@/shared/api/core";
import { useRcsSender } from "@/features/rcs-sender";
import { rcsTemplateColumns } from "./rcsTemplateColumns";

const SORT_COLUMNS: RcsSortColumn[] = [
  "template_name",
  "status",
  "updated_on",
  "template_type",
];
const isSortColumn = (key: string): key is RcsSortColumn =>
  (SORT_COLUMNS as string[]).includes(key);
const LIST_TYPES: RcsListTemplateType[] = [
  "text_message",
  "rich_card",
  "carousel",
];
const STATUSES: RcsTemplateStatus[] = ["Approved", "Pending", "Rejected"];

export function useTemplateRcsPage() {
  const navigate = useNavigate();
  const sender = useRcsSender(CURRENT_TUC_ID, {
    autoSelectFirst: true,
    shared: true,
  });

  /* ---------- server-side list state ---------- */
  // The page belongs to one sender profile + message type: changing either starts at page 1 again
  // (derived from the selection, so there is no effect and no request for a stale page).
  const selectionKey = `${sender.profileName ?? ""}|${sender.messageTypeName ?? ""}`;
  const [paged, setPaged] = useState({ key: selectionKey, page: 1 });
  const page = paged.key === selectionKey ? paged.page : 1;
  const setPage = (next: number) => setPaged({ key: selectionKey, page: next });
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [sort, setSort] = useState<{ column: RcsSortColumn; isAsc: boolean }>({
    column: "updated_on",
    isAsc: false,
  });
  const [filters, setFilters] = useState<Record<string, string>>({});

  const request = useMemo<RcsTemplateListRequest | undefined>(() => {
    if (!sender.profileName || !sender.messageTypeName) return undefined;
    const type = filters.template_type as RcsListTemplateType | undefined;
    const statuses = (filters.status ?? "")
      .split(",")
      .filter((s): s is RcsTemplateStatus =>
        (STATUSES as string[]).includes(s),
      );
    return {
      sender_profile: sender.profileName,
      message_type: sender.messageTypeName,
      tuc_id: CURRENT_TUC_ID,
      limit: pageSize,
      page_no: page,
      sort_by_column: sort.column,
      is_asc: sort.isAsc,
      ...(filters.template_name
        ? { template_name: filters.template_name }
        : {}),
      ...(type && LIST_TYPES.includes(type) ? { template_type: type } : {}),
      ...(statuses.length ? { status: statuses } : {}),
    };
  }, [
    sender.profileName,
    sender.messageTypeName,
    page,
    pageSize,
    sort,
    filters,
  ]);

  const list = useRcsTemplateList(request);

  /* ---------- row actions ---------- */
  const [toDelete, setToDelete] = useState<RcsTemplateListItem | null>(null);
  const deleteMutation = useDeleteRcsTemplate();
  const toast = useToast();

  const columns = useMemo(
    () =>
      rcsTemplateColumns({
        onEdit: (row) => navigate(rcsTemplateEditPath(row.id)),
        onDelete: setToDelete,
      }),
    [navigate],
  );

  return {
    sender,
    rows: list.data?.data ?? [],
    isLoading: sender.isLoading || (!!request && list.isPending),
    hasSelection: !!request,
    /** No RCS sender profile at all: the table says so and Create is disabled. */
    noProfiles: !sender.isLoading && !sender.hasProfiles,
    columns,
    create: () => navigate(ROUTE_PATHS.templateRcsCreate),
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
    toDelete,
    closeDelete: () => setToDelete(null),
    confirmDelete: async () => {
      if (!toDelete) return;
      try {
        await deleteMutation.mutateAsync({
          body: { id: Number(toDelete.id), update_by: getUpdateBy() },
        });
        toast.success(T.deleted(toDelete.template_name));
      } catch (error) {
        toast.error(isApiError(error) ? error.message : T.deleteFailed);
      }
    },
  };
}
