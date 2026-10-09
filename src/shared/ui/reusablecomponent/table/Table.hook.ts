import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TABLE_TEXT } from "@/shared/config/constants";
import {
  DEFAULT_MIN_CHARS_FOR_SUGGESTIONS,
  DEFAULT_PAGE_SIZE,
  DEFAULT_PAGE_SIZE_OPTIONS,
  defaultGetRowId,
} from "./config/constants";
import { useLatest } from "@/shared/lib";
import {
  arrangeColumns,
  buildHeaderGroups,
  downloadCsv,
  getFilterOptions,
  normalizeColumns,
} from "./lib";
import {
  useFitToViewport,
  useRowSelection,
  useTableFilters,
  useTablePagination,
  useTableSearch,
  useTableSort,
} from "./model";
import type { FilterOption, TableProps } from "./Table.types";

const NO_EXCLUSIONS: string[] = [];

/**
 * All table state and derived data. Rows flow:
 * data -> sort -> filter -> search -> paginate.
 */
export function useTable<TData>(props: TableProps<TData>) {
  const {
    data,
    columns: columnsProp,
    getRowId = defaultGetRowId,
    isLoading = false,
    showSearchInput = false,
    searchPlaceholder = TABLE_TEXT.searchPlaceholder,
    showFilterButton = true,
    showDownloadButton = true,
    showRowNumbers = false,
    showFooter = false,
    emptyMessage = TABLE_TEXT.empty,
    pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
    fitToViewport = true,
    excludeFromSearch = NO_EXCLUSIONS,
    onSearchChange,
    enableSearchSuggestions = false,
    minCharsForSuggestions = DEFAULT_MIN_CHARS_FOR_SUGGESTIONS,
    suggestionLimit,
    downloadFileName = TABLE_TEXT.downloadFileName,
    onDownload,
    pagination = true,
    defaultPageSize = DEFAULT_PAGE_SIZE,
    selectable = false,
    isRowSelectable,
    onSelectedRowsChange,
    onFilteredDataChange,
    serverSidePagination,
    serverSideSorting,
    serverSideFiltering,
  } = props;

  /* Columns */
  const columns = useMemo(() => normalizeColumns(columnsProp), [columnsProp]);
  const visibleColumns = useMemo(
    () => arrangeColumns(columns.filter((c) => !c.hidden)),
    [columns],
  );
  const headerGroups = useMemo(
    () => buildHeaderGroups(visibleColumns),
    [visibleColumns],
  );
  const filterableColumns = useMemo(
    () => columns.filter((c) => c.filterable),
    [columns],
  );

  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const toggleCollapse = useCallback(
    (columnId: string) =>
      setCollapsed((prev) => ({ ...prev, [columnId]: !prev[columnId] })),
    [],
  );

  /* Row ids are resolved once from the row's position in `data`, so they stay stable across sort/filter/paging */
  const rowIds = useMemo(
    () => new Map(data.map((row, index) => [row, getRowId(row, index)])),
    [data, getRowId],
  );
  const idOf = useCallback((row: TData) => rowIds.get(row) ?? -1, [rowIds]);

  /* Row pipeline */
  const sort = useTableSort({ rows: data, columns, server: serverSideSorting });
  const filters = useTableFilters({
    rows: sort.sortedRows,
    columns,
    server: serverSideFiltering,
  });
  const search = useTableSearch({
    rows: filters.filteredRows,
    columns,
    isServerSide: !!serverSideFiltering,
    excludeFromSearch,
    onSearchChange,
    suggestions: {
      enabled: enableSearchSuggestions,
      minChars: minCharsForSuggestions,
      limit: suggestionLimit,
    },
  });
  const filteredRows = search.searchedRows;

  const paging = useTablePagination({
    rows: filteredRows,
    enabled: pagination,
    defaultPageSize,
    server: serverSidePagination,
    resetKey: props.resetPageKey,
  });

  const selection = useRowSelection({
    enabled: selectable,
    availableRows: filteredRows,
    pageRows: paging.pageRows,
    getRowId: idOf,
    isRowSelectable,
    onChange: onSelectedRowsChange,
  });

  const onFilteredDataChangeRef = useLatest(onFilteredDataChange);
  useEffect(() => {
    if (!serverSideFiltering) onFilteredDataChangeRef.current?.(filteredRows);
  }, [filteredRows, serverSideFiltering, onFilteredDataChangeRef]);

  /* Filter options: fixed ones from config, otherwise derived from the loaded data */
  const filterOptions = useMemo(() => {
    const options: Record<string, FilterOption[]> = {};
    for (const column of filterableColumns) {
      options[column.id] =
        column.filterConfig?.options ?? getFilterOptions(data, column);
    }
    return options;
  }, [data, filterableColumns]);

  /* Actions that touch several slices */
  const { setQuery } = search;
  const { reset: resetFilterState } = filters;
  const { resetSort } = sort;
  const resetAll = useCallback(() => {
    resetFilterState();
    setQuery("");
    resetSort();
  }, [resetFilterState, setQuery, resetSort]);

  const download = useCallback(() => {
    if (onDownload) onDownload(filteredRows, columns);
    else downloadCsv(filteredRows, columns, downloadFileName);
  }, [onDownload, filteredRows, columns, downloadFileName]);

  /* Layout */
  const scrollRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const maxBodyHeight = useFitToViewport(fitToViewport, scrollRef, footerRef, [
    filters.isPanelOpen,
    filters.applied,
    isLoading,
    pagination,
  ]);

  /** Props with defaults applied, for the views. */
  const ui = {
    isLoading,
    showSearchInput,
    searchPlaceholder,
    minCharsForSuggestions,
    showFilterButton,
    showDownloadButton,
    showRowNumbers,
    showFooter,
    emptyMessage,
    pagination,
    pageSizeOptions,
  };

  return {
    props,
    ui,
    columns,
    visibleColumns,
    headerGroups,
    filterableColumns,
    filterOptions,
    collapsed,
    toggleCollapse,
    idOf,
    sort,
    filters,
    search,
    paging,
    selection,
    filteredRows,
    resetAll,
    download,
    scrollRef,
    footerRef,
    maxBodyHeight,
  };
}

export type TableState<TData> = ReturnType<typeof useTable<TData>>;
