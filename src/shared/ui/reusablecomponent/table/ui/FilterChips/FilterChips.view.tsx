import { X } from "lucide-react";
import { TABLE_TEXT } from "@/shared/config/constants";
import { getColumnLabel } from "../../lib";
import type { TableSectionProps } from "../types";
import styles from "./FilterChips.module.scss";

export function FilterChips<TData>({ table }: TableSectionProps<TData>) {
  const { filters, columns } = table;
  const entries = Object.entries(filters.applied);
  if (entries.length === 0) return null;

  return (
    <ul className={styles.root} aria-label={TABLE_TEXT.appliedFilters}>
      {entries.map(([columnId, value]) => {
        const column = columns.find((c) => c.id === columnId);
        const label = TABLE_TEXT.filterChip(column ? getColumnLabel(column) : columnId, value);
        return (
          <li key={columnId} className={styles.chip}>
            <span>{label}</span>
            <button
              type="button"
              className={styles.remove}
              onClick={() => filters.remove(columnId)}
              aria-label={TABLE_TEXT.removeFilter(label)}
            >
              <X size={12} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
