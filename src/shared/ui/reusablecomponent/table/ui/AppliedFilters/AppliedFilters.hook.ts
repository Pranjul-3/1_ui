import { useEffect, useRef, useState } from "react";
import { useFloatingPosition } from "@/shared/lib/useFloatingPosition";
import {
  APPLIED_FILTERS_PANEL_MAX_HEIGHT,
  APPLIED_FILTERS_PANEL_WIDTH,
} from "../../config/constants";

/** Open / close + placement of the floating "Applied filters" panel. */
export function useAppliedFilters() {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const position = useFloatingPosition(anchorRef, panelRef, {
    open,
    maxHeight: APPLIED_FILTERS_PANEL_MAX_HEIGHT,
    minWidth: APPLIED_FILTERS_PANEL_WIDTH,
  });

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !anchorRef.current?.contains(t))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return {
    open,
    setOpen,
    toggle: () => setOpen((o) => !o),
    anchorRef,
    panelRef,
    position,
  };
}
