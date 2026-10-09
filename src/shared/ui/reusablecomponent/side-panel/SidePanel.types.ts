import type { ReactNode } from "react";

export interface SidePanelProps {
  /** Accessible name of the panel, e.g. "Campaign details". */
  ariaLabel: string;
  /** Title in the header (cut at 20 characters, full text in a tooltip). */
  title: string;
  /** Under the title, e.g. a status chip. */
  badge?: ReactNode;
  /** Left of the title, e.g. a ChannelBadge. */
  icon?: ReactNode;
  /** Colours the panel's top edge (a Chip tone name, e.g. "success"). */
  tone?: string;
  onClose: () => void;
  /** Default "Close". */
  closeLabel?: string;
  /** A row of buttons under the header. */
  actions?: ReactNode;
  /** Accessible name of the actions row. */
  actionsLabel?: string;
  /** The body (e.g. SidePanelSection blocks). */
  children: ReactNode;
  className?: string;
}

export interface SidePanelSectionProps {
  /** Small upper-case heading. */
  title?: string;
  children: ReactNode;
}
