import type { CSSProperties } from "react";
import type { TableState } from "../Table.hook";
import type { TableColumn } from "../Table.types";

/** Props for the internal sections that render a slice of the table state. */
export interface TableSectionProps<TData> {
  table: TableState<TData>;
}

export const columnCellStyle = <TData>(
  column: TableColumn<TData>,
): CSSProperties => ({
  width: column.width,
  minWidth: column.width,
  maxWidth: column.width,
  textAlign: column.align,
});
