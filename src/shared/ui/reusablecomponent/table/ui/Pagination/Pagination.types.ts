export interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  /** Rows-per-page choices; leave out (with `onPageSizeChange`) to hide the "10 / Per Page" picker. */
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  /** Expected to also return to page 1. */
  onPageSizeChange?: (pageSize: number) => void;
  className?: string;
}
