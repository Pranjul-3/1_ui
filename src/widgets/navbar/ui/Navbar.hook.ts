import { useActiveNavigation } from "@/shared/slices";
import { NAVBAR_TEXT } from "@/shared/config/constants";
import type { NavbarProps } from "./Navbar.types";

export function useNavbar({ tabs }: NavbarProps) {
  const { sidebarItem, navbarTab } = useActiveNavigation();
  const visibleTabs = tabs ?? sidebarItem?.tabs ?? [];

  return {
    tabs: visibleTabs,
    activeTabId: navbarTab?.id ?? null,
    label: NAVBAR_TEXT.sectionsAria(sidebarItem?.label),
  };
}
