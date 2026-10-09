import type { TableSkeletonProps } from "./TableSkeleton.types";
import styles from "./TableSkeleton.module.scss";

/** Placeholder `<tr>`s; render inside a `<tbody>`. */
export function TableSkeleton({ rowCount, columnWidths }: TableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rowCount }, (_, row) => (
        <tr key={row} className={styles.row} aria-hidden>
          {columnWidths.map((width, col) => (
            <td key={col} className={styles.cell}>
              <span
                className={styles.bar}
                style={{ width, animationDelay: `${(row + col) * 60}ms` }}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
