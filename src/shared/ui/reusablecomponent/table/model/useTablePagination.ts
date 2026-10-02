import { useCallback, useMemo, useState } from "react";
import type { ServerSidePagination } from "../Table.types";

interface Options<TData> {
  rows: TData[];
  enabled: boolean;
  defaultPageSize: number;
  server?: ServerSidePagination;
}

export function useTablePagination<TData>({ rows, enabled, defaultPageSize, server }: Options<TData>) {
  const [page, setPage] = useState(1);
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

  return { currentPage, pageSize, totalItems, pageRows, rowOffset, goToPage, changePageSize };
}
