import type { ComponentPropsWithoutRef } from "react";

export interface StatusRowProps extends ComponentPropsWithoutRef<"li"> {
  /** Colours the rail on the left edge (a Chip tone name, e.g. "success"). */
  tone?: string;
  /** Its details are open: tinted, and kept in view while the list scrolls (sticky). */
  selected?: boolean;
  /** Just added to the list: a short highlight. */
  fresh?: boolean;
}
