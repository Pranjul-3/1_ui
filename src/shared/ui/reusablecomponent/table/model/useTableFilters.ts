import { useCallback, useMemo, useState } from "react";
import { filterRows, toServerFilters } from "../lib";
import type {
  FilterState,
  ServerSideFiltering,
  TableColumn,
} from "../Table.types";

interface Options<TData> {
  rows: TData[];
  columns: TableColumn<TData>[];
  server?: ServerSideFiltering;
}

const withoutEmpty = (filters: FilterState): FilterState =>
  Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== ""),
  );

/**
 * Filters are edited as a draft in the panel and only take effect on `apply`.
 */
export function useTableFilters<TData>({
  rows,
  columns,
  server,
}: Options<TData>) {
  const [applied, setApplied] = useState<FilterState>({});
  const [draft, setDraft] = useState<FilterState>({});
  const [isPanelOpen, setPanelOpen] = useState(false);

  const commit = useCallback(
    (next: FilterState) => {
      const clean = withoutEmpty(next);
      setApplied(clean);
      setDraft(clean);
      server?.onFilterChange(toServerFilters(clean, columns));
    },
    [server, columns],
  );

  const setDraftValue = useCallback((columnId: string, value: string) => {
    setDraft((prev) => ({ ...prev, [columnId]: value }));
  }, []);

  const apply = useCallback(() => {
    commit(draft);
    setPanelOpen(false);
  }, [commit, draft]);

  const reset = useCallback(() => commit({}), [commit]);

  const remove = useCallback(
    (columnId: string) => {
      const { [columnId]: _removed, ...rest } = applied;
      commit(rest);
    },
    [applied, commit],
  );

  const togglePanel = useCallback(() => {
    // Opening starts the draft from what is currently applied.
    if (!isPanelOpen) setDraft(applied);
    setPanelOpen(!isPanelOpen);
  }, [isPanelOpen, applied]);

  const filteredRows = useMemo(
    () => (server ? rows : filterRows(rows, applied, columns)),
    [server, rows, applied, columns],
  );

  return {
    applied,
    draft,
    isPanelOpen,
    filteredRows,
    setDraftValue,
    apply,
    reset,
    remove,
    togglePanel,
  };
}
