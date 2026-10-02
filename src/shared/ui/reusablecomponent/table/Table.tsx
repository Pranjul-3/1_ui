import { useTable } from "./Table.hook";
import type { TableProps } from "./Table.types";
import { TableView } from "./Table.view";

/** Client- or server-driven data table with search, filters, sorting, paging and selection. */
export function Table<TData>(props: TableProps<TData>) {
  const table = useTable(props);
  return <TableView table={table} />;
}
