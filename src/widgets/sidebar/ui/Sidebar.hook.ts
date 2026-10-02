import { useCallback, useEffect } from "react";
import {
  mobileSidebarClosed,
  selectSidebarUi,
  sidebarCollapseToggled,
  useActiveNavigation,
  useNavigationDispatch,
  useNavigationSelector,
} from "@/shared/slices";
import { NAVIGATION_TREE } from "@/shared/config/navigation";
import type { SidebarProps } from "./Sidebar.types";

export function useSidebar({ items = NAVIGATION_TREE }: SidebarProps) {
  const dispatch = useNavigationDispatch();
  const { isCollapsed, isMobileOpen } = useNavigationSelector(selectSidebarUi);
  const { sidebarItem } = useActiveNavigation();

  const toggleCollapse = useCallback(() => dispatch(sidebarCollapseToggled()), [dispatch]);
  const closeMobile = useCallback(() => dispatch(mobileSidebarClosed()), [dispatch]);

  useEffect(() => {
    if (!isMobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && closeMobile();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMobileOpen, closeMobile]);

  return {
    items,
    activeItemId: sidebarItem?.id ?? null,
    isCollapsed,
    isMobileOpen,
    toggleCollapse,
    closeMobile,
  };
}
