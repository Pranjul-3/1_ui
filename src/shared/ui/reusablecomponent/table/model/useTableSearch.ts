import { useCallback, useMemo, useState } from "react";
import { getSearchableColumns, getSearchSuggestions, searchRows } from "../lib";
import type { TableColumn } from "../Table.types";

interface Options<TData> {
  rows: TData[];
  columns: TableColumn<TData>[];
  /** Server handles searching; only report the query. */
  isServerSide: boolean;
  excludeFromSearch: string[];
  onSearchChange?: (query: string) => void;
  suggestions: { enabled: boolean; minChars: number; limit?: number };
}

export function useTableSearch<TData>({
  rows,
  columns,
  isServerSide,
  excludeFromSearch,
  onSearchChange,
  suggestions: suggestionOptions,
}: Options<TData>) {
  const [query, setQueryState] = useState("");

  const searchableColumns = useMemo(
    () => getSearchableColumns(columns, excludeFromSearch),
    [columns, excludeFromSearch],
  );

  const setQuery = useCallback(
    (value: string) => {
      setQueryState(value);
      onSearchChange?.(value);
    },
    [onSearchChange],
  );

  const searchedRows = useMemo(
    () => (isServerSide ? rows : searchRows(rows, searchableColumns, query)),
    [isServerSide, rows, searchableColumns, query],
  );

  const { enabled, minChars, limit } = suggestionOptions;
  const suggestions = useMemo(
    () =>
      enabled
        ? getSearchSuggestions(rows, searchableColumns, query, minChars, limit)
        : [],
    [enabled, rows, searchableColumns, query, minChars, limit],
  );

  return { query, setQuery, searchedRows, suggestions };
}
