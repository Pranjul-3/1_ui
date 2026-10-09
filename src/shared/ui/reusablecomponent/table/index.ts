// Public API of the table. Import from here, never from inner files.

export { Table } from "./Table";
export { TableView } from "./Table.view";
export { useTable, type TableState } from "./Table.hook";
export type {
  CellContext,
  ColumnFilterConfig,
  ColumnSearchConfig,
  FilterMode,
  FilterOption,
  FilterState,
  FilterType,
  RowId,
  SearchStrategy,
  ServerSideFiltering,
  ServerSidePagination,
  ServerSideSorting,
  SortDirection,
  SortState,
  TableColumn,
  TableProps,
} from "./Table.types";

// Building blocks that are useful on their own.
export {
  RowActions,
  ROW_ACTION_PRESETS,
  type RowAction,
  type RowActionsProps,
} from "./ui/RowActions";
export { Pagination, type PaginationProps } from "./ui/Pagination";
export { SearchBox, type SearchBoxProps } from "./ui/SearchBox";
export { FilterField, type FilterFieldProps } from "./ui/FilterField";
export { toCsv, downloadCsv, timestampedFileName } from "./lib";
