import { useCallback, useEffect, useRef, useState } from "react";
import { useClickOutside } from "@/shared/lib";
import {
  MENU_ESTIMATED_HEIGHT,
  MENU_OFFSET,
  MENU_WIDTH,
  VIEWPORT_MARGIN,
} from "./RowActions.config";
import type { MenuPosition, RowAction } from "./RowActions.types";

/** Places the menu under the trigger, or above it when there is no room below. */
function computePosition(trigger: HTMLElement): MenuPosition {
  const rect = trigger.getBoundingClientRect();
  const openUpward =
    window.innerHeight - rect.bottom < MENU_ESTIMATED_HEIGHT &&
    rect.top > MENU_ESTIMATED_HEIGHT;
  const maxLeft = window.innerWidth - MENU_WIDTH - VIEWPORT_MARGIN;
  const left = Math.min(
    Math.max(rect.right - MENU_WIDTH, VIEWPORT_MARGIN),
    maxLeft,
  );

  return openUpward
    ? { bottom: window.innerHeight - rect.top + MENU_OFFSET, left }
    : { top: rect.bottom + MENU_OFFSET, left };
}

export function useRowActions<TRecord>(record: TRecord) {
  const [isOpen, setOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition>({ left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);
  const reposition = useCallback(() => {
    if (triggerRef.current) setPosition(computePosition(triggerRef.current));
  }, []);

  useClickOutside([triggerRef, menuRef], close, isOpen);

  useEffect(() => {
    if (!isOpen) return;
    reposition();
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [isOpen, reposition, close]);

  const select = (action: RowAction<TRecord>) => {
    close();
    action.onSelect(record);
  };

  return {
    isOpen,
    position,
    triggerRef,
    menuRef,
    toggle: () => setOpen((o) => !o),
    select,
  };
}
