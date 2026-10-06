import type { ReactNode } from "react";

export interface AccordionProps {
  title: ReactNode;
  /** ⓘ next to the title (e.g. what the section is for). */
  info?: ReactNode;
  /** Small content on the right of the header, before the count (e.g. a chip). */
  aside?: ReactNode;
  /** Small red count in the header (e.g. errors in the section). */
  count?: number;
  /** Closed, can't be opened, lock icon; `lockedReason` is the tooltip. */
  locked?: boolean;
  lockedReason?: string;
  /** Uncontrolled starting state. Default closed. */
  defaultOpen?: boolean;
  /** Controlled: open state from the parent (e.g. open the section with an error). Use with `onOpenChange`. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Red border (e.g. the section has problems). */
  invalid?: boolean;
  children: ReactNode;
  /** Shown under the header even when closed (e.g. an error list). */
  footer?: ReactNode;
  /** Accessible name for the header toggle (defaults to the title when it is text). */
  toggleLabel?: string;
  className?: string;
}
