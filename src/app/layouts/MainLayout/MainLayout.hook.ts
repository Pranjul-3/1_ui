import { useEffect } from "react";
import { useActiveNavigation, useNavigationTracker } from "@/shared/slices";

export function useMainLayout() {
  useNavigationTracker();

  const { sidebarItem } = useActiveNavigation();
  const tabTitle = sidebarItem?.label;

  // Browser tab title = sidebar item only (no app name, no navbar tab).
  useEffect(() => {
    if (tabTitle) document.title = tabTitle;
  }, [tabTitle]);

  return { hasNavbar: (sidebarItem?.tabs?.length ?? 0) > 0 };
}
