import { NESTED_VALUE_KEYS } from "../config/constants";
import type { TableColumn } from "../Table.types";

type AnyRecord = Record<string, unknown>;

/** Reads `row[key]`, falling back to the nested objects in `NESTED_VALUE_KEYS`. */
export function readField(row: unknown, key: string): unknown {
  const record = row as AnyRecord | null | undefined;
  if (record?.[key] != null) return record[key];

  for (const nestedKey of NESTED_VALUE_KEYS) {
    const value = (record?.[nestedKey] as AnyRecord | undefined)?.[key];
    if (value !== undefined) return value;
  }
  return undefined;
}

/** The single source of a column's value, shared by render, sort, filter, search and export. */
export function getColumnValue<TData>(
  row: TData,
  column: TableColumn<TData>,
): unknown {
  if (column.accessorFn) return column.accessorFn(row);
  return readField(row, column.accessorKey ?? column.id);
}

/** Text shown for a value in filter options, chips and matching. */
export function toDisplayValue(
  value: unknown,
  customValueGetter?: (value: unknown) => string,
): string {
  if (customValueGetter) return customValueGetter(value);
  if (typeof value === "boolean") return value ? "active" : "inactive";
  return String(value);
}

export function getColumnLabel<TData>(column: TableColumn<TData>): string {
  return typeof column.header === "string" ? column.header : column.id;
}
