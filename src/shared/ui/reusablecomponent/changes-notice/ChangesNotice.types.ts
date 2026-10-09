import type { ReactNode } from "react";

export interface ChangeNoticeItem {
  id: string;
  title: string;
  /** Second line, e.g. "Running → Completed · Page 2". */
  detail: ReactNode;
}

export interface ChangesNoticeProps {
  items: ChangeNoticeItem[];
  /** Button text, e.g. "2 status changes". Nothing is shown while `items` is empty. */
  label: string;
  /** Accessible name of the list popover, e.g. "Status changes". */
  listLabel: string;
  /** Called with the item's id when its Go is clicked (the popover closes first). */
  onGo: (id: string) => void;
  /** Defaults: "View", "Go", "Go to {title}". */
  viewLabel?: string;
  goLabel?: string;
  goAriaLabel?: (title: string) => string;
  className?: string;
}
