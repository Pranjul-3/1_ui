import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { cx } from "@/shared/lib";
import { useFloatingPosition } from "@/shared/lib/useFloatingPosition";
import { POPOVER_DEFAULT_MAX_HEIGHT, POPOVER_OFFSET } from "./Popover.config";
import type { PopoverProps } from "./Popover.types";
import styles from "./Popover.module.scss";

/** Menus of other components (e.g. a Dropdown inside the panel) are portaled too: they count as inside. */
const NESTED_LAYER = '[role="listbox"], [role="tooltip"]';

/**
 * Floating panel next to an anchor (not a modal): portaled, kept inside the viewport, closes on an
 * outside click or Escape. Content is up to the caller.
 */
export function Popover({
  open,
  onClose,
  anchorRef,
  children,
  ariaLabel,
  role = "dialog",
  width,
  minWidth = 0,
  maxHeight = POPOVER_DEFAULT_MAX_HEIGHT,
  className,
}: PopoverProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const position = useFloatingPosition(anchorRef, panelRef, {
    open,
    maxHeight,
    minWidth: width ?? minWidth,
    offset: POPOVER_OFFSET,
  });

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      const target = event.target as Element;
      if (
        panelRef.current?.contains(target) ||
        anchorRef.current?.contains(target) ||
        target.closest?.(NESTED_LAYER)
      )
        return;
      onClose();
    };
    // A nested menu closes first on Escape; the panel closes on the next one.
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector('[role="listbox"]'))
        onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;
  return createPortal(
    <div
      ref={panelRef}
      role={role}
      aria-label={ariaLabel}
      className={cx(styles.panel, className)}
      style={{
        left: position?.left ?? 0,
        top: position?.top,
        bottom: position?.bottom,
        width: width ?? position?.width,
        maxHeight: position?.maxHeight,
        visibility: position ? "visible" : "hidden",
      }}
    >
      {children}
    </div>,
    document.body,
  );
}
