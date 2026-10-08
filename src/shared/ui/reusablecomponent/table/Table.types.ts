import type { CSSProperties, ReactNode } from "react";

export type RowId = string | number;

/* ---------------------------------- Sort ---------------------------------- */

export type SortDirection = "asc" | "desc";

export interface SortState {
  columnId: string;
  direction: SortDirection;
}

/* --------------------------------- Filter --------------------------------- */

export type FilterType = "name" | "date" | "numeric" | "boolean";

/** `text` = free typing, `dropdown` = pick from options, `both` = either. */
export type FilterMode = "text" | "dropdown" | "both";

export interface FilterOption {
  value: string;
  label: string;
}

export interface ColumnFilterConfig {
  /** Maps a raw cell value to the string that is shown and matched. */
  customValueGetter?: (value: unknown) => string;
  placeholder?: string;
  /** Fixed options. When omitted, options are derived from the data. */
  options?: FilterOption[];
  filterMode?: FilterMode;
  /** Allows picking several options; they are OR-ed together. */
  isMultiSelect?: boolean;
}

/** Column id -> raw filter input. Multi-select values are comma-joined. */
export type FilterState = Record<string, string>;

/* --------------------------------- Search --------------------------------- */

export type SearchStrategy = "default" | "exact" | "startsWith" | "custom";

export interface ColumnSearchConfig<TData> {
  /** Value to search against, when it differs from the column value. */
  accessorFn?: (row: TData) => unknown;
  strategy?: SearchStrategy;
  customPredicate?: (value: unknown, query: string) => boolean;
  exclude?: boolean;
}

/* --------------------------------- Column --------------------------------- */

export interface CellContext<TData> {
  row: TData;
  value: unknown;
  rowIndex: number;
}

export type HeaderRenderer<TData> =
  | ReactNode
  | ((context: { column: TableColumn<TData> }) => ReactNode);

export interface TableColumn<TData> {
  id: string;
  header: HeaderRenderer<TData>;
  /** Defaults to rendering the column value as text. */
  cell?: (context: CellContext<TData>) => ReactNode;
  footer?: HeaderRenderer<TData>;

  /** Where the value comes from. Falls back to `row[id]`, then `row.data[id]`. */
  accessorKey?: string;
  accessorFn?: (row: TData) => unknown;

  /** Default `true`. */
  sortable?: boolean;
  sortFn?: (a: TData, b: TData, direction: SortDirection) => number;

  /** Default `true`, but a column only shows in the filter panel when `filterType` is set. */
  filterable?: boolean;
  filterType?: FilterType;
  filterConfig?: ColumnFilterConfig;

  searchConfig?: ColumnSearchConfig<TData>;

  collapsible?: boolean;
  hidden?: boolean;
  isDisabled?: boolean;
  /** Default `true`. Set `false` to leave the column out of downloads. */
  exportable?: boolean;

  /** Columns sharing a `parentGroup` get a spanning header above them. */
  parentGroup?: string;
  groupOrder?: number;
  subOrder?: number;

  /** Key sent to the server for sorting/filtering. Defaults to `id`. */
  serverSideKey?: string;

  /** CSS width of the column, e.g. `100` or `"12rem"`. */
  width?: number | string;
  align?: "left" | "center" | "right";
}

/* ------------------------------- Server side ------------------------------- */

export interface ServerSidePagination {
  currentPage: number;
  pageSize: number;
  totalRecords: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export interface ServerSideSorting {
  sortColumn: string | null;
  sortDirection: SortDirection | null;
  onSortChange: (column: string, direction: SortDirection) => void;
}

export interface ServerSideFiltering {
  /** Receives `{ [serverSideKey]: value }` for every non-empty filter. */
  onFilterChange: (filters: Record<string, string>) => void;
}

/* ---------------------------------- Props ---------------------------------- */

export interface TableProps<TData> {
  data: TData[];
  columns: TableColumn<TData>[];
  /**
   * Stable row id, used for selection and React keys. `index` is the row's
   * position in `data`. Defaults to `row.id ?? row.serialNumber ?? index`.
   */
  getRowId?: (row: TData, index: number) => RowId;
  isLoading?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Caps the table height to the space left in the viewport. Default `true`. */
  fitToViewport?: boolean;

  /* Toolbar */
  toolbarContent?: ReactNode;
  /**
   * Shown at the far left of the toolbar (e.g. the selectors that decide what the table lists: WABA,
   * sender profile + message type). Dropdowns inside take the buttons' height.
   */
  leftHeaderComponent?: ReactNode;
  /**
   * Client-side paging goes back to page 1 whenever this value changes (e.g. the selected WABA).
   * Server-side paging resets in the page's own state instead.
   */
  resetPageKey?: string | number | null;
  showSearchInput?: boolean;
  searchPlaceholder?: string;
  excludeFromSearch?: string[];
  onSearchChange?: (query: string) => void;
  enableSearchSuggestions?: boolean;
  minCharsForSuggestions?: number;
  suggestionLimit?: number;
  showFilterButton?: boolean;
  showDownloadButton?: boolean;
  /** Base name for downloaded files; a timestamp is appended. */
  downloadFileName?: string;
  /** Replaces the built-in CSV download, e.g. to export XLSX. */
  onDownload?: (rows: TData[], columns: TableColumn<TData>[]) => void;

  /* Body / footer */
  showRowNumbers?: boolean;
  showFooter?: boolean;
  footerContent?: ReactNode;
  emptyMessage?: ReactNode;

  /* Pagination */
  pagination?: boolean;
  pageSizeOptions?: number[];
  defaultPageSize?: number;

  /* Selection */
  selectable?: boolean;
  isRowSelectable?: (row: TData) => boolean;
  onSelectedRowsChange?: (selectedRowIds: RowId[]) => void;
  /** Shown in the toolbar while at least one row is selected. */
  selectionActions?: ReactNode;

  /** Fires with the rows left after client-side search and filters. */
  onFilteredDataChange?: (rows: TData[]) => void;

  serverSidePagination?: ServerSidePagination;
  serverSideSorting?: ServerSideSorting;
  serverSideFiltering?: ServerSideFiltering;
}
