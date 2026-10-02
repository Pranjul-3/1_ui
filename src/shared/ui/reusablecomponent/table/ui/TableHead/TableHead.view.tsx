import { useEffect, useRef } from "react";
import { TABLE_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import type { TableColumn } from "../../Table.types";
import { columnCellStyle, type TableSectionProps } from "../types";
import type { HeaderCellProps, SelectAllCheckboxProps } from "./TableHead.types";
import styles from "./TableHead.module.scss";

export function TableHead<TData>({ table }: TableSectionProps<TData>) {
  const { visibleColumns, headerGroups, ui, selection, sort, collapsed, toggleCollapse } = table;
  const hasGroups = headerGroups.length > 0;
  const leadRowSpan = hasGroups ? 2 : undefined;

  const renderHeaderCell = (column: TableColumn<TData>, extra?: Partial<HeaderCellProps<TData>>) => (
    <HeaderCell
      key={column.id}
      column={column}
      sortDirection={sort.getDirection(column.id)}
      onSort={(direction) => sort.setSort(column.id, direction)}
      isCollapsed={!!collapsed[column.id]}
      onToggleCollapse={() => toggleCollapse(column.id)}
      {...extra}
    />
  );

  const leadCells = (
    <>
      {selection.enabled && (
        <th className={styles.leadCell} rowSpan={leadRowSpan}>
          <SelectAllCheckbox
            checked={selection.allOnPageSelected}
            indeterminate={selection.someOnPageSelected}
            onToggle={selection.togglePage}
          />
        </th>
      )}
      {ui.showRowNumbers && (
        <th className={styles.leadCell} rowSpan={leadRowSpan}>
          #
        </th>
      )}
    </>
  );

  if (!hasGroups) {
    return (
      <thead className={styles.root}>
        <tr>
          {leadCells}
          {visibleColumns.map((column) => renderHeaderCell(column))}
        </tr>
      </thead>
    );
  }

  return (
    <thead className={styles.root}>
      <tr>
        {leadCells}
        {visibleColumns.map((column) => {
          if (!column.parentGroup) return renderHeaderCell(column, { rowSpan: 2 });
          const group = headerGroups.find((g) => g.firstColumnId === column.id);
          return group ? (
            <th key={`group-${group.id}`} className={styles.groupCell} colSpan={group.colSpan} scope="colgroup">
              {group.id}
            </th>
          ) : null;
        })}
      </tr>
      <tr>
        {visibleColumns
          .filter((column) => column.parentGroup)
          .map((column) => renderHeaderCell(column, { isGrouped: true }))}
      </tr>
    </thead>
  );
}

function HeaderCell<TData>({
  column,
  sortDirection,
  onSort,
  isCollapsed,
  onToggleCollapse,
  rowSpan,
  isGrouped,
}: HeaderCellProps<TData>) {
  const header = typeof column.header === "function" ? column.header({ column }) : column.header;
  const canSort = column.sortable && !column.isDisabled;
  const ariaSort = sortDirection === "asc" ? "ascending" : sortDirection === "desc" ? "descending" : undefined;

  return (
    <th
      scope="col"
      rowSpan={rowSpan}
      aria-sort={ariaSort}
      className={cx(styles.cell, isGrouped && styles.groupedCell, column.isDisabled && styles.disabled)}
      style={{ ...columnCellStyle(column), width: isCollapsed ? "30%" : column.width }}
    >
      <div className={styles.cellInner}>
        {!isCollapsed && (
          <span className={styles.label}>
            {header}
            {canSort && (
              <span className={styles.sort}>
                <SortButton direction="asc" active={sortDirection === "asc"} onClick={() => onSort("asc")} />
                <SortButton direction="desc" active={sortDirection === "desc"} onClick={() => onSort("desc")} />
              </span>
            )}
          </span>
        )}
        {column.collapsible && (
          <button
            type="button"
            className={styles.collapse}
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? TABLE_TEXT.expandColumn : TABLE_TEXT.collapseColumn}
          >
            {isCollapsed ? ">" : "<"}
          </button>
        )}
      </div>
    </th>
  );
}

function SortButton({ direction, active, onClick }: { direction: "asc" | "desc"; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className={cx(styles.sortButton, styles[direction], active && styles.sortActive)}
      onClick={onClick}
      disabled={active}
      aria-label={direction === "asc" ? TABLE_TEXT.sortAscending : TABLE_TEXT.sortDescending}
    >
      {direction === "asc" ? "▲" : "▼"}
    </button>
  );
}

function SelectAllCheckbox({ checked, indeterminate, onToggle }: SelectAllCheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      className={styles.checkbox}
      checked={checked}
      onChange={onToggle}
      aria-label={TABLE_TEXT.selectAllOnPage}
    />
  );
}
