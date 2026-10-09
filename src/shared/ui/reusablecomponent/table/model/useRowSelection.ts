import { useCallback, useMemo, useState } from "react";
import type { RowId } from "../Table.types";
import { useLatest } from "@/shared/lib";

interface Options<TData> {
  enabled: boolean;
  /** Every row that can currently be selected (after search and filters). */
  availableRows: TData[];
  /** The rows on the current page; "select all" acts on these. */
  pageRows: TData[];
  getRowId: (row: TData) => RowId;
  isRowSelectable?: (row: TData) => boolean;
  onChange?: (ids: RowId[]) => void;
}

const NO_SELECTION = new Set<RowId>();

export function useRowSelection<TData>({
  enabled,
  availableRows,
  pageRows,
  getRowId,
  isRowSelectable,
  onChange,
}: Options<TData>) {
  const [picked, setPicked] = useState<Set<RowId>>(NO_SELECTION);
  const onChangeRef = useLatest(onChange);

  const commit = useCallback(
    (next: Set<RowId>) => {
      setPicked(next);
      onChangeRef.current?.([...next]);
    },
    [onChangeRef],
  );

  const canSelect = useCallback(
    (row: TData) => isRowSelectable?.(row) ?? true,
    [isRowSelectable],
  );

  // What is selected = what was picked, among the rows that still exist (filtered out / removed rows
  // drop out) — worked out on render, not written back by an effect.
  const availableIds = useMemo(
    () => new Set(availableRows.map((row) => getRowId(row))),
    [availableRows, getRowId],
  );
  const selected = useMemo(
    () => new Set([...picked].filter((id) => availableIds.has(id))),
    [picked, availableIds],
  );

  const pageSelectableIds = useMemo(
    () => pageRows.filter(canSelect).map((row) => getRowId(row)),
    [pageRows, canSelect, getRowId],
  );
  const selectedOnPage = pageSelectableIds.filter((id) =>
    selected.has(id),
  ).length;
  const allOnPageSelected =
    pageSelectableIds.length > 0 && selectedOnPage === pageSelectableIds.length;
  const someOnPageSelected = selectedOnPage > 0 && !allOnPageSelected;

  /** Clears the page when anything on it is selected, otherwise selects it all. */
  const togglePage = useCallback(() => {
    const next = new Set(selected);
    const clear = selectedOnPage > 0;
    pageSelectableIds.forEach((id) => (clear ? next.delete(id) : next.add(id)));
    commit(next);
  }, [selected, selectedOnPage, pageSelectableIds, commit]);

  const toggleRow = useCallback(
    (row: TData) => {
      if (!canSelect(row)) return;
      const id = getRowId(row);
      const next = new Set(selected);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      commit(next);
    },
    [canSelect, getRowId, selected, commit],
  );

  return {
    enabled,
    selectedCount: selected.size,
    isSelected: (id: RowId) => selected.has(id),
    canSelect,
    allOnPageSelected,
    someOnPageSelected,
    togglePage,
    toggleRow,
  };
}
