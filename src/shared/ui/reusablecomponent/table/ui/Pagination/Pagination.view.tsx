import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { PAGINATION_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { usePagination } from "./Pagination.hook";
import type { PaginationProps } from "./Pagination.types";
import styles from "./Pagination.module.scss";

export function Pagination(props: PaginationProps) {
  const { totalItems, pageSize, pageSizeOptions, onPageSizeChange, className } = props;
  const p = usePagination(props);

  return (
    <nav className={cx(styles.root, className)} aria-label={PAGINATION_TEXT.navLabel}>
      <div className={styles.group}>
        <span className={styles.muted}>{p.summary}</span>
        <div className={styles.selectWrap}>
          <select
            className={styles.select}
            value={pageSize}
            aria-label={PAGINATION_TEXT.rowsPerPage}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <ChevronDown className={styles.selectIcon} size={16} aria-hidden />
        </div>
        <span className={styles.muted}>{PAGINATION_TEXT.perPage}</span>
      </div>

      {totalItems > 0 && (
        <div className={styles.group}>
          <input
            type="number"
            className={styles.pageInput}
            min={1}
            max={p.pageCount}
            value={p.pageInputValue}
            aria-label={PAGINATION_TEXT.currentPage}
            onChange={(e) => p.setDraftPage(e.target.value)}
            onBlur={p.commitDraft}
            onKeyDown={(e) => e.key === "Enter" && p.commitDraft()}
          />
          <span className={styles.muted}>{PAGINATION_TEXT.ofPages(p.pageCount)}</span>
          <button type="button" className={styles.navButton} disabled={!p.canGoBack} onClick={p.goBack} aria-label={PAGINATION_TEXT.previous}>
            <ChevronLeft size={20} />
          </button>
          <button type="button" className={styles.navButton} disabled={!p.canGoForward} onClick={p.goForward} aria-label={PAGINATION_TEXT.next}>
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </nav>
  );
}
