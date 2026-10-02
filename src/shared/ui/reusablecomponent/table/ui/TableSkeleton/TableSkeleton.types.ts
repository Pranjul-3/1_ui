export interface TableSkeletonProps {
  rowCount: number;
  /** One entry per rendered column; `undefined` lets the bar fill the cell. */
  columnWidths: Array<number | string | undefined>;
}
