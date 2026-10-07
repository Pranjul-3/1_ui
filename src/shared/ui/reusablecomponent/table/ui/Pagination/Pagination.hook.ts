import { useState } from "react";
import { PAGINATION_TEXT } from "@/shared/config/constants";
import type { PaginationProps } from "./Pagination.types";

export function usePagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(totalItems / pageSize));
  const firstItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastItem = Math.min(currentPage * pageSize, totalItems);

  // `null` = not editing, so the input simply mirrors `currentPage`.
  const [draftPage, setDraftPage] = useState<string | null>(null);

  const commitDraft = () => {
    if (draftPage === null) return;
    const page = Math.min(Math.max(parseInt(draftPage, 10) || 1, 1), pageCount);
    setDraftPage(null);
    if (page !== currentPage) onPageChange(page);
  };

  return {
    pageCount,
    summary:
      totalItems === 0
        ? PAGINATION_TEXT.noItems
        : PAGINATION_TEXT.range(firstItem, lastItem, totalItems),
    pageInputValue: draftPage ?? String(currentPage),
    setDraftPage,
    commitDraft,
    canGoBack: currentPage > 1,
    canGoForward: currentPage < pageCount,
    goBack: () => onPageChange(currentPage - 1),
    goForward: () => onPageChange(currentPage + 1),
  };
}
