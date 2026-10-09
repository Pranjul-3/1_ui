import { cx } from "@/shared/lib";
import type { TableState } from "./Table.hook";
import { FilterPanel } from "./ui/FilterPanel";
import { Pagination } from "./ui/Pagination";
import { TableBody } from "./ui/TableBody";
import { TableFooter } from "./ui/TableFooter";
import { TableHead } from "./ui/TableHead";
import { TableToolbar } from "./ui/TableToolbar";
import styles from "./Table.module.scss";

export interface TableViewProps<TData> {
  table: TableState<TData>;
}

/** Layout only; all state comes from `useTable`. */
export function TableView<TData>({ table }: TableViewProps<TData>) {
  const { props, ui, filters, paging, scrollRef, footerRef, maxBodyHeight } =
    table;
  const showFilterPanel = ui.showFilterButton && filters.isPanelOpen;
  const showBottomBar = ui.pagination || props.footerContent;

  return (
    <div className={cx(styles.root, props.className)}>
      {/* No empty toolbar strip when the table has no search / filter / download / extra content. */}
      {(ui.showSearchInput ||
        ui.showFilterButton ||
        ui.showDownloadButton ||
        props.toolbarContent ||
        props.leftHeaderComponent ||
        props.selectionActions) && <TableToolbar table={table} />}

      <div className={styles.layout}>
        <div className={styles.main} style={props.style}>
          <div
            ref={scrollRef}
            className={styles.scroll}
            style={{ maxHeight: maxBodyHeight }}
          >
            <table className={styles.table} aria-busy={ui.isLoading}>
              <TableHead table={table} />
              <TableBody table={table} />
              {ui.showFooter && <TableFooter table={table} />}
            </table>
          </div>

          {showBottomBar && (
            <div ref={footerRef} className={styles.bottomBar}>
              {ui.pagination && (
                <Pagination
                  className={styles.pagination}
                  currentPage={paging.currentPage}
                  totalItems={paging.totalItems}
                  pageSize={paging.pageSize}
                  pageSizeOptions={ui.pageSizeOptions}
                  onPageChange={paging.goToPage}
                  onPageSizeChange={paging.changePageSize}
                />
              )}
              {props.footerContent && (
                <div className={styles.footerContent}>
                  {props.footerContent}
                </div>
              )}
            </div>
          )}
        </div>

        {showFilterPanel && <FilterPanel table={table} />}
      </div>
    </div>
  );
}
