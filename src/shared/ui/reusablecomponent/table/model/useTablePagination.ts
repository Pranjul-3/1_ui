import { useCallback, useMemo, useState } from "react";
import type { ServerSidePagination } from "../Table.types";

interface Options<TData> {
  rows: TData[];
  enabled: boolean;
  defaultPageSize: number;
  server?: ServerSidePagination;
  /** Back to page 1 whenever this changes (client-side paging). */
  resetKey?: string | number | null;
}

export function useTablePagination<TData>({
  rows,
  enabled,
  defaultPageSize,
  server,
  resetKey,
}: Options<TData>) {
  // The page belongs to one reset key: a new key starts at page 1 (derived, so no effect / flash).
  const [paged, setPaged] = useState<{
    key: Options<TData>["resetKey"];
    page: number;
  }>({ key: resetKey, page: 1 });
  const page = paged.key === resetKey ? paged.page : 1;
  const setPage = useCallback(
    (next: number) => setPaged({ key: resetKey, page: next }),
    [resetKey],
  );
  const [clientPageSize, setClientPageSize] = useState(defaultPageSize);

  const totalItems = server ? server.totalRecords : rows.length;
  const pageSize = server ? server.pageSize : clientPageSize;
  const pageCount = Math.max(1, Math.ceil(totalItems / pageSize));
  // Clamp instead of syncing with an effect, so shrinking data never shows an empty page.
  const currentPage = server ? server.currentPage : Math.min(page, pageCount);

  const goToPage = useCallback(
    (next: number) => (server ? server.onPageChange(next) : setPage(next)),
    [server],
  );

  const changePageSize = useCallback(
    (size: number) => {
      if (server) {
        server.onPageSizeChange(size);
        server.onPageChange(1);
      } else {
        setClientPageSize(size);
        setPage(1);
      }
    },
    [server],
  );

  const pageRows = useMemo(() => {
    if (!enabled || server) return rows;
    const start = (currentPage - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }, [enabled, server, rows, currentPage, pageSize]);

  /** Row number of the first row on the page, minus one. */
  const rowOffset = enabled ? (currentPage - 1) * pageSize : 0;

  return {
    currentPage,
    pageSize,
    totalItems,
    pageRows,
    rowOffset,
    goToPage,
    changePageSize,
  };
}
