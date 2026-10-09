import { EXACT_MATCH_WORDS, MULTI_VALUE_DELIMITER } from "../config/constants";
import type { FilterOption, FilterState, TableColumn } from "../Table.types";
import { getColumnValue, toDisplayValue } from "./value";

export const splitMultiValue = (value: string): string[] =>
  value
    .split(MULTI_VALUE_DELIMITER)
    .map((part) => part.trim())
    .filter(Boolean);

export const joinMultiValue = (values: string[]): string =>
  values.join(MULTI_VALUE_DELIMITER);

function matchesText(
  value: unknown,
  query: string,
  customValueGetter?: (value: unknown) => string,
): boolean {
  if (value == null) return false;
  if (Array.isArray(value))
    return value.some((item) => matchesText(item, query, customValueGetter));

  const needle = query.toLowerCase();
  const display = toDisplayValue(value, customValueGetter).toLowerCase();

  if (typeof value === "boolean")
    return display === needle || String(value) === needle;
  if (EXACT_MATCH_WORDS.includes(needle)) return display === needle;
  return display.includes(needle);
}

function matchesNumber(value: unknown, query: string): boolean {
  const expected = Number(query);
  const actual = Number(value);
  return (
    value != null &&
    !Number.isNaN(expected) &&
    !Number.isNaN(actual) &&
    actual === expected
  );
}

/** Compares calendar days. `YYYY-MM-DD` input is read as a local date, not UTC. */
function matchesDate(value: unknown, query: string): boolean {
  if (!value) return false;
  const actual = new Date(value as string | number | Date);
  if (Number.isNaN(actual.getTime())) return false;

  const isoDay = /^(\d{4})-(\d{2})-(\d{2})$/.exec(query);
  const expected = isoDay
    ? new Date(Number(isoDay[1]), Number(isoDay[2]) - 1, Number(isoDay[3]))
    : new Date(query);
  return actual.toDateString() === expected.toDateString();
}

function matchesFilter<TData>(
  row: TData,
  column: TableColumn<TData>,
  query: string,
): boolean {
  const value = getColumnValue(row, column);

  switch (column.filterType) {
    case "date":
      return matchesDate(value, query);
    case "numeric":
      return matchesNumber(value, query);
    default: {
      const { isMultiSelect, customValueGetter } = column.filterConfig ?? {};
      const queries = isMultiSelect ? splitMultiValue(query) : [query];
      return queries.some((q) => matchesText(value, q, customValueGetter));
    }
  }
}

export function filterRows<TData>(
  rows: TData[],
  filters: FilterState,
  columns: TableColumn<TData>[],
): TData[] {
  const active = Object.entries(filters).flatMap(([columnId, query]) => {
    const column = columns.find((c) => c.id === columnId);
    return column && query ? [{ column, query }] : [];
  });
  if (active.length === 0) return rows;

  return rows.filter((row) =>
    active.every(({ column, query }) => matchesFilter(row, column, query)),
  );
}

/** Sorted unique values of a column, for use as dropdown options. */
export function getFilterOptions<TData>(
  rows: TData[],
  column: TableColumn<TData>,
): FilterOption[] {
  const getter = column.filterConfig?.customValueGetter;
  const unique = new Set<string>();

  for (const row of rows) {
    const value = getColumnValue(row, column);
    if (value == null) continue;
    if (Array.isArray(value) && !getter) {
      value
        .filter((item) => item != null)
        .forEach((item) => unique.add(String(item)));
    } else {
      unique.add(toDisplayValue(value, getter));
    }
  }

  return [...unique].sort().map((value) => ({ value, label: value }));
}

/** Converts the filter state into the `{ [serverSideKey]: value }` shape sent to the server. */
export function toServerFilters<TData>(
  filters: FilterState,
  columns: TableColumn<TData>[],
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [columnId, value] of Object.entries(filters)) {
    if (!value) continue;
    const column = columns.find((c) => c.id === columnId);
    result[column?.serverSideKey ?? columnId] = value;
  }
  return result;
}
