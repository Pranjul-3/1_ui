import type { ReactNode } from "react";

export interface ListBoardProps {
  /** The header bar across the full width (filters, search…). */
  head?: ReactNode;
  /** The rows (they scroll; the header and footer stay put). */
  children: ReactNode;
  /** Under the rows (e.g. Pagination); pinned at the bottom once the card reaches the page bottom. */
  footer?: ReactNode;
  /** Floats over the rows (e.g. NewItemsPill). */
  overlay?: ReactNode;
  /** Beside the rows (e.g. a SidePanel with the selected item's details). */
  aside?: ReactNode;
  className?: string;
}
