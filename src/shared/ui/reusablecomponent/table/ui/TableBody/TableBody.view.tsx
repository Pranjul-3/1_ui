import type { ReactNode } from "react";
import { TABLE_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { Checkbox } from "../../../checkbox";
import { Tooltip } from "../../../tooltip";
import { SKELETON_ROW_COUNT } from "../../config/constants";
import { getColumnValue } from "../../lib";
import type { TableColumn } from "../../Table.types";
import { TableSkeleton } from "../TableSkeleton";
import { columnCellStyle, type TableSectionProps } from "../types";
import styles from "./TableBody.module.scss";

const renderDefaultCell = (value: unknown): ReactNode =>
  value == null ? "" : Array.isArray(value) ? value.join(", ") : String(value);

export function TableBody<TData>({ table }: TableSectionProps<TData>) {
  const {
    ui,
    visibleColumns,
    headerGroups,
    paging,
    selection,
    collapsed,
    idOf,
  } = table;
  const leadColumnCount =
    (selection.enabled ? 1 : 0) + (ui.showRowNumbers ? 1 : 0);
  const groupStarts = new Set(headerGroups.map((g) => g.firstColumnId));

  if (ui.isLoading) {
    return (
      <tbody>
        <TableSkeleton
          rowCount={SKELETON_ROW_COUNT}
          columnWidths={[
            ...Array(leadColumnCount).fill("16px"),
            ...visibleColumns.map((c) => c.width),
          ]}
        />
      </tbody>
    );
  }

  if (paging.pageRows.length === 0) {
    return (
      <tbody>
        <tr>
          <td
            className={styles.empty}
            colSpan={visibleColumns.length + leadColumnCount}
          >
            {ui.emptyMessage}
          </td>
        </tr>
      </tbody>
    );
  }

  const renderCell = (
    row: TData,
    rowIndex: number,
    column: TableColumn<TData>,
  ) => {
    if (collapsed[column.id]) return null;
    const value = getColumnValue(row, column);
    return column.cell
      ? column.cell({ row, value, rowIndex })
      : renderDefaultCell(value);
  };

  return (
    <tbody>
      {paging.pageRows.map((row, index) => {
        const rowId = idOf(row);
        const rowIndex = paging.rowOffset + index;
        const selectable = selection.canSelect(row);
        const selected = selection.isSelected(rowId);

        return (
          <tr
            key={rowId}
            className={cx(styles.row, selected && styles.selected)}
            aria-selected={selection.enabled ? selected : undefined}
          >
            {selection.enabled && (
              <td className={styles.leadCell}>
                <Tooltip
                  content={TABLE_TEXT.cannotSelectRow}
                  disabled={selectable}
                >
                  <Checkbox
                    size="sm"
                    checked={selected}
                    disabled={!selectable}
                    onChange={() => selection.toggleRow(row)}
                    ariaLabel={TABLE_TEXT.selectRow(rowIndex + 1)}
                    name={`select-row-${rowId}`}
                  />
                </Tooltip>
              </td>
            )}
            {ui.showRowNumbers && (
              <td className={styles.leadCell}>{rowIndex + 1}</td>
            )}

            {visibleColumns.map((column) => (
              <td
                key={column.id}
                className={cx(
                  styles.cell,
                  groupStarts.has(column.id) && styles.groupStart,
                  column.isDisabled && styles.disabled,
                )}
                style={columnCellStyle(column)}
              >
                {renderCell(row, rowIndex, column)}
              </td>
            ))}
          </tr>
        );
      })}
    </tbody>
  );
}
