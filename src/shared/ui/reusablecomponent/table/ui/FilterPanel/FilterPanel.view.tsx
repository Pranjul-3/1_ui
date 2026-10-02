import { X } from "lucide-react";
import { TABLE_TEXT } from "@/shared/config/constants";
import { getColumnLabel } from "../../lib";
import { FilterField } from "../FilterField";
import type { TableSectionProps } from "../types";
import styles from "./FilterPanel.module.scss";

export function FilterPanel<TData>({ table }: TableSectionProps<TData>) {
  const { filterableColumns, filterOptions, filters, resetAll } = table;

  return (
    <aside className={styles.root} aria-label={TABLE_TEXT.filtersTitle}>
      <header className={styles.header}>
        <h3 className={styles.title}>{TABLE_TEXT.filtersTitle}</h3>
        <button type="button" className={styles.close} onClick={filters.togglePanel} aria-label={TABLE_TEXT.closeFilters}>
          <X size={18} />
        </button>
      </header>

      <div className={styles.fields}>
        {filterableColumns.map((column) => {
          const label = getColumnLabel(column);
          return (
            <div key={column.id} className={styles.field}>
              <span className={styles.label}>{label}</span>
              <FilterField
                value={filters.draft[column.id] ?? ""}
                onChange={(value) => filters.setDraftValue(column.id, value)}
                options={filterOptions[column.id]}
                label={label}
                placeholder={column.filterConfig?.placeholder}
                filterType={column.filterType}
                filterMode={column.filterConfig?.filterMode}
                isMultiSelect={column.filterConfig?.isMultiSelect}
              />
            </div>
          );
        })}
      </div>

      <footer className={styles.footer}>
        <button type="button" className={styles.secondary} onClick={resetAll}>
          {TABLE_TEXT.reset}
        </button>
        <button type="button" className={styles.primary} onClick={filters.apply}>
          {TABLE_TEXT.apply}
        </button>
      </footer>
    </aside>
  );
}
