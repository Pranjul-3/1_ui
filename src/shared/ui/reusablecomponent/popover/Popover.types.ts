import type { ReactNode, RefObject } from "react";

export interface PopoverProps {
  open: boolean;
  /** Outside click, Escape (and the caller's own close buttons). */
  onClose: () => void;
  /** Element the panel opens next to (below, or above when there is no room). */
  anchorRef: RefObject<HTMLElement | null>;
  children: ReactNode;
  /** Accessible name of the panel. */
  ariaLabel: string;
  /** `"menu"` for a list of actions, `"dialog"` (default) for a small form. */
  role?: "dialog" | "menu";
  /** Panel width in px (default: the anchor width, at least `minWidth`). */
  width?: number;
  minWidth?: number;
  maxHeight?: number;
  className?: string;
}
