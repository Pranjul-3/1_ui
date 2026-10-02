export interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  pageSizeOptions: number[];
  onPageChange: (page: number) => void;
  /** Expected to also return to page 1. */
  onPageSizeChange: (pageSize: number) => void;
  className?: string;
}
