import type { TableColumn } from "../Table.types";

export interface HeaderGroup {
  id: string;
  firstColumnId: string;
  colSpan: number;
}

/** Applies column defaults once so the rest of the table can rely on them. */
export function normalizeColumns<TData>(
  columns: TableColumn<TData>[],
): TableColumn<TData>[] {
  return columns.map((column) => ({
    ...column,
    sortable: column.sortable !== false,
    filterable: column.filterable !== false && column.filterType !== undefined,
    collapsible: column.collapsible === true,
    hidden: column.hidden === true,
    isDisabled: column.isDisabled === true,
    exportable: column.exportable !== false,
  }));
}

const byGroupOrder = <TData>(a: TableColumn<TData>, b: TableColumn<TData>) =>
  (a.groupOrder ?? 0) - (b.groupOrder ?? 0) ||
  (a.subOrder ?? 0) - (b.subOrder ?? 0);

/**
 * Keeps the columns of each group next to each other, at the position of the
 * group's first column, ordered by `groupOrder` then `subOrder`.
 */
export function arrangeColumns<TData>(
  columns: TableColumn<TData>[],
): TableColumn<TData>[] {
  const arranged: TableColumn<TData>[] = [];
  const placedGroups = new Set<string>();

  for (const column of columns) {
    const group = column.parentGroup;
    if (!group) {
      arranged.push(column);
      continue;
    }
    if (placedGroups.has(group)) continue;
    placedGroups.add(group);
    arranged.push(
      ...columns.filter((c) => c.parentGroup === group).sort(byGroupOrder),
    );
  }
  return arranged;
}

/** Expects arranged columns (see `arrangeColumns`). */
export function buildHeaderGroups<TData>(
  columns: TableColumn<TData>[],
): HeaderGroup[] {
  const groups: HeaderGroup[] = [];
  for (const column of columns) {
    if (!column.parentGroup) continue;
    const last = groups[groups.length - 1];
    if (last?.id === column.parentGroup) last.colSpan++;
    else
      groups.push({
        id: column.parentGroup,
        firstColumnId: column.id,
        colSpan: 1,
      });
  }
  return groups;
}
