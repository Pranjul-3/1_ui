import { useCallback } from "react";
import {
  mobileSidebarToggled,
  selectSidebarUi,
  useNavigationDispatch,
  useNavigationSelector,
} from "@/shared/slices";

export function useAppBar() {
  const dispatch = useNavigationDispatch();
  const { isMobileOpen } = useNavigationSelector(selectSidebarUi);

  const toggleMobileSidebar = useCallback(() => dispatch(mobileSidebarToggled()), [dispatch]);

  return {
    isMobileSidebarOpen: isMobileOpen,
    toggleMobileSidebar,
  };
}
