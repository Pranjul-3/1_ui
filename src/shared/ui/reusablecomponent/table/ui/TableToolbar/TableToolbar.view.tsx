import { Filter } from "lucide-react";
import { TABLE_TEXT } from "@/shared/config/constants";
import { Button } from "../../../button";
import { DownloadButton } from "../DownloadButton";
import { SearchBox } from "../SearchBox";
import type { TableSectionProps } from "../types";
import styles from "./TableToolbar.module.scss";

export function TableToolbar<TData>({ table }: TableSectionProps<TData>) {
  const { ui, props, search, selection, filters, filteredRows, download } = table;
  const showSelectionActions = selection.enabled && selection.selectedCount > 0 && props.selectionActions;

  return (
    <div className={styles.root}>
      {ui.showSearchInput && (
        <SearchBox
          className={styles.search}
          value={search.query}
          onChange={search.setQuery}
          placeholder={ui.searchPlaceholder}
          suggestions={search.suggestions}
          minCharsForSuggestions={ui.minCharsForSuggestions}
        />
      )}

      <div className={styles.content}>
        {props.toolbarContent}
        {showSelectionActions && <div className={styles.selectionActions}>{props.selectionActions}</div>}
      </div>

      {(ui.showDownloadButton || ui.showFilterButton) && (
        <div className={styles.buttons}>
          {ui.showDownloadButton && <DownloadButton onDownload={download} disabled={filteredRows.length === 0} />}
          {ui.showFilterButton && (
            <Button
              variant={filters.isPanelOpen ? "secondary" : "outline"}
              icon={<Filter size={16} />}
              onClick={filters.togglePanel}
              aria-pressed={filters.isPanelOpen}
              title={filters.isPanelOpen ? TABLE_TEXT.hideFilters : TABLE_TEXT.showFilters}
            >
              {TABLE_TEXT.filter}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
