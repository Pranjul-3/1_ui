import { columnCellStyle, type TableSectionProps } from "../types";
import styles from "./TableFooter.module.scss";

export function TableFooter<TData>({ table }: TableSectionProps<TData>) {
  const { ui, visibleColumns, selection, collapsed } = table;

  return (
    <tfoot className={styles.root}>
      <tr>
        {selection.enabled && <td className={styles.leadCell} />}
        {ui.showRowNumbers && <td className={styles.leadCell} />}
        {visibleColumns.map((column) => (
          <td
            key={column.id}
            className={styles.cell}
            style={columnCellStyle(column)}
          >
            {!collapsed[column.id] &&
              (typeof column.footer === "function"
                ? column.footer({ column })
                : column.footer)}
          </td>
        ))}
      </tr>
    </tfoot>
  );
}
