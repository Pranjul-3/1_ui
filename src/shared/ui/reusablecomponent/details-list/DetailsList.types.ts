export interface DetailsListItem {
  label: string;
  value: string;
  /** Shown as an alert line (red), e.g. a failure reason. */
  alert?: boolean;
  /** Cut after this many characters (full text in a tooltip). Default 20. */
  max?: number;
}

export interface DetailsListProps {
  items: DetailsListItem[];
  className?: string;
}
