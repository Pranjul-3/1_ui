import { useCallback, useMemo, useState } from "react";
import { sortRows } from "../lib";
import type {
  ServerSideSorting,
  SortDirection,
  SortState,
  TableColumn,
} from "../Table.types";

interface Options<TData> {
  rows: TData[];
  columns: TableColumn<TData>[];
  server?: ServerSideSorting;
}

export function useTableSort<TData>({ rows, columns, server }: Options<TData>) {
  const [clientSort, setClientSort] = useState<SortState | null>(null);

  const serverKeyOf = useCallback(
    (columnId: string) =>
      columns.find((c) => c.id === columnId)?.serverSideKey ?? columnId,
    [columns],
  );

  const getDirection = useCallback(
    (columnId: string): SortDirection | null => {
      if (server)
        return server.sortColumn === serverKeyOf(columnId)
          ? server.sortDirection
          : null;
      return clientSort?.columnId === columnId ? clientSort.direction : null;
    },
    [server, clientSort, serverKeyOf],
  );

  const setSort = useCallback(
    (columnId: string, direction: SortDirection) => {
      if (server) server.onSortChange(serverKeyOf(columnId), direction);
      else setClientSort({ columnId, direction });
    },
    [server, serverKeyOf],
  );

  const resetSort = useCallback(() => setClientSort(null), []);

  const sortedRows = useMemo(
    () => (server ? rows : sortRows(rows, clientSort, columns)),
    [server, rows, clientSort, columns],
  );

  return { sortedRows, getDirection, setSort, resetSort };
}
