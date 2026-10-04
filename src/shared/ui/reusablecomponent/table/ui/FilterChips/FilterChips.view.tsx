import { TABLE_TEXT } from "@/shared/config/constants";
import { Chip } from "../../../chip";
import { getColumnLabel } from "../../lib";
import type { TableSectionProps } from "../types";
import styles from "./FilterChips.module.scss";

/** Applied filters as shared Chips (× removes one). */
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
          <li key={columnId}>
            <Chip label={label} tone="brand" size="sm" onRemove={() => filters.remove(columnId)} />
          </li>
        );
      })}
    </ul>
  );
}
