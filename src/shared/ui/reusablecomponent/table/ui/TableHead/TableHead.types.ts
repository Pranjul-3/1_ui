import type { SortDirection, TableColumn } from "../../Table.types";

export interface HeaderCellProps<TData> {
  column: TableColumn<TData>;
  sortDirection: SortDirection | null;
  onSort: (direction: SortDirection) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  rowSpan?: number;
  /** Sub-header under a column group. */
  isGrouped?: boolean;
}

export interface SelectAllCheckboxProps {
  checked: boolean;
  indeterminate: boolean;
  onToggle: () => void;
}
