import type { NavTab } from "@/shared/config/navigation";

export interface NavbarProps {
  /** Overrides the tabs of the active sidebar item. */
  tabs?: NavTab[];
}
