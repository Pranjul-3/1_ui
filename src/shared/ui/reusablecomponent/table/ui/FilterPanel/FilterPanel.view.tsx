import { X } from "lucide-react";
import { TABLE_TEXT } from "@/shared/config/constants";
import { Button } from "../../../button";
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
        <Button
          variant="ghost"
          size="sm"
          icon={<X size={16} />}
          aria-label={TABLE_TEXT.closeFilters}
          onClick={filters.togglePanel}
        />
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
        <Button variant="outline" size="sm" onClick={resetAll}>
          {TABLE_TEXT.reset}
        </Button>
        <Button size="sm" onClick={filters.apply}>
          {TABLE_TEXT.apply}
        </Button>
      </footer>
    </aside>
  );
}
