import type { SortDirection, SortState, TableColumn } from "../Table.types";
import { getColumnValue } from "./value";

/** Empty values go last when ascending and first when descending. */
export function compareValues(
  a: unknown,
  b: unknown,
  direction: SortDirection,
): number {
  const sign = direction === "asc" ? 1 : -1;
  if (a === b) return 0;
  if (a == null) return sign;
  if (b == null) return -sign;
  if (typeof a === "string" && typeof b === "string")
    return a.localeCompare(b) * sign;
  return ((a as number) < (b as number) ? -1 : 1) * sign;
}

export function sortRows<TData>(
  rows: TData[],
  sort: SortState | null,
  columns: TableColumn<TData>[],
): TData[] {
  if (!sort) return rows;

  const column = columns.find((c) => c.id === sort.columnId);
  if (!column?.sortable) return rows;

  const compare = column.sortFn
    ? (a: TData, b: TData) => column.sortFn!(a, b, sort.direction)
    : (a: TData, b: TData) =>
        compareValues(
          getColumnValue(a, column),
          getColumnValue(b, column),
          sort.direction,
        );

  return [...rows].sort(compare);
}
