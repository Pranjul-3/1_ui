import { ChevronLeft, ChevronRight } from "lucide-react";
import { PAGINATION_TEXT } from "@/shared/config/constants";
import { cx } from "@/shared/lib";
import { Button } from "../../../button";
import { Dropdown } from "../../../dropdown";
import { TextField } from "../../../text-field";
import { usePagination } from "./Pagination.hook";
import type { PaginationProps } from "./Pagination.types";
import styles from "./Pagination.module.scss";

/** Range, optional rows-per-page (shared Dropdown), page number (shared TextField) and previous / next (shared Buttons). */
export function Pagination(props: PaginationProps) {
  const { totalItems, pageSize, pageSizeOptions, onPageSizeChange, className } =
    props;
  const p = usePagination(props);

  return (
    <nav
      className={cx(styles.root, className)}
      aria-label={PAGINATION_TEXT.navLabel}
    >
      <div className={styles.group}>
        <span className={styles.muted}>{p.summary}</span>
        {props.afterSummary}
        {pageSizeOptions?.length && onPageSizeChange ? (
          <>
            <Dropdown
              size="sm"
              className={styles.pageSize}
              options={pageSizeOptions.map((option) => ({
                value: String(option),
                label: String(option),
              }))}
              value={String(pageSize)}
              onChange={(v) => v && onPageSizeChange(Number(v))}
              clearable={false}
              placeholder={PAGINATION_TEXT.rowsPerPage}
              name="page-size"
            />
            <span className={styles.muted}>{PAGINATION_TEXT.perPage}</span>
          </>
        ) : null}
      </div>

      {totalItems > 0 && (
        <div className={styles.group}>
          <TextField
            type="number"
            name="page"
            className={styles.pageInput}
            value={p.pageInputValue}
            placeholder={PAGINATION_TEXT.currentPage}
            onChange={p.setDraftPage}
            onBlur={p.commitDraft}
            onEnter={p.commitDraft}
          />
          <span className={styles.muted}>
            {PAGINATION_TEXT.ofPages(p.pageCount)}
          </span>
          <Button
            variant="ghost"
            size="sm"
            icon={<ChevronLeft size={18} />}
            aria-label={PAGINATION_TEXT.previous}
            disabled={!p.canGoBack}
            disabledReason={PAGINATION_TEXT.onFirstPage}
            onClick={p.goBack}
          />
          <Button
            variant="ghost"
            size="sm"
            icon={<ChevronRight size={18} />}
            aria-label={PAGINATION_TEXT.next}
            disabled={!p.canGoForward}
            disabledReason={PAGINATION_TEXT.onLastPage}
            onClick={p.goForward}
          />
        </div>
      )}
    </nav>
  );
}
