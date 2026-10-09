import type { SearchStrategy, TableColumn } from "../Table.types";
import { getColumnValue } from "./value";

/** `query` must already be lower-cased. */
export function matchesSearch(
  value: unknown,
  query: string,
  strategy: SearchStrategy = "default",
  customPredicate?: (value: unknown, query: string) => boolean,
): boolean {
  if (value == null) return false;
  if (Array.isArray(value)) {
    return value.some((item) =>
      matchesSearch(item, query, strategy, customPredicate),
    );
  }

  const text = String(value).toLowerCase();
  switch (strategy) {
    case "exact":
      return text === query;
    case "startsWith":
      return text.startsWith(query);
    case "custom":
      return customPredicate?.(value, query) ?? false;
    default:
      return text.includes(query);
  }
}

export function getSearchableColumns<TData>(
  columns: TableColumn<TData>[],
  excludeFromSearch: string[],
): TableColumn<TData>[] {
  return columns.filter(
    (c) => !c.searchConfig?.exclude && !excludeFromSearch.includes(c.id),
  );
}

export function getSearchValue<TData>(
  row: TData,
  column: TableColumn<TData>,
): unknown {
  return column.searchConfig?.accessorFn
    ? column.searchConfig.accessorFn(row)
    : getColumnValue(row, column);
}

/** Expects searchable columns (see `getSearchableColumns`). */
export function searchRows<TData>(
  rows: TData[],
  columns: TableColumn<TData>[],
  query: string,
): TData[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return rows;

  return rows.filter((row) =>
    columns.some((column) =>
      matchesSearch(
        getSearchValue(row, column),
        needle,
        column.searchConfig?.strategy,
        column.searchConfig?.customPredicate,
      ),
    ),
  );
}

/** Sorted values that start with the query. Expects searchable columns. */
export function getSearchSuggestions<TData>(
  rows: TData[],
  columns: TableColumn<TData>[],
  query: string,
  minChars: number,
  limit?: number,
): string[] {
  const needle = query.trim().toLowerCase();
  if (needle.length < minChars) return [];

  const suggestions = new Set<string>();
  for (const row of rows) {
    for (const column of columns) {
      const value = getSearchValue(row, column);
      if (value == null) continue;
      const text = String(value);
      if (text.toLowerCase().startsWith(needle)) suggestions.add(text);
    }
  }

  const sorted = [...suggestions].sort();
  return limit ? sorted.slice(0, limit) : sorted;
}
