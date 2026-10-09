import { useEffect } from "react";
import { useMatches } from "react-router";
import { isRouteHandle } from "@/shared/config/navigation";
import { redirectFor, useChannelAccess } from "@/features/channel-access";
import { useActiveNavigation } from "@/shared/slices";
import { LOG_TEXT } from "@/shared/config/constants";
import { logger } from "@/shared/lib/logger";

export type ContentState = "ready" | "loading" | "error" | "none";

/**
 * The shell follows the channels active on the TUC: the sidebar / navbar show only what the user has,
 * a URL they may not open goes to one they may, and pages wait until the channels are known.
 */
export function useMainLayout() {
  const access = useChannelAccess();
  const { sidebarItem, navbarTab } = useActiveNavigation();
  const tabTitle = sidebarItem?.label;

  // Browser tab title = sidebar item only (no app name, no navbar tab).
  useEffect(() => {
    if (tabTitle) document.title = tabTitle;
  }, [tabTitle]);

  // Create / edit pages hide the tabs (route handle), so a half-made template can't be left for the other tab.
  const isFocusedPage = useMatches().some(
    (m) => isRouteHandle(m.handle) && m.handle.hideNavbar === true,
  );
  const item = access.tree.find((i) => i.id === sidebarItem?.id);
  const tabs = item?.tabs ?? [];
  const content: ContentState = access.isLoading
    ? "loading"
    : access.isError
      ? "error"
      : access.tree.length === 0
        ? "none"
        : "ready";

  const redirectTo =
    content === "ready"
      ? redirectFor(access.tree, sidebarItem?.id, navbarTab?.id)
      : null;

  // Dev log: why a page was redirected, or why no page can show (logging is a side effect: after render).
  const pathname = sidebarItem ? (navbarTab?.path ?? sidebarItem.path) : "";
  useEffect(() => {
    if (content === "error") logger.warn(LOG_TEXT.access.loadFailed);
    else if (content === "none") logger.warn(LOG_TEXT.access.noChannels);
    else if (redirectTo) {
      const needs = navbarTab?.channels ?? sidebarItem?.channels ?? [];
      const embedded = !!(
        navbarTab?.embeddedSignup ?? sidebarItem?.embeddedSignup
      );
      logger.info(
        LOG_TEXT.access.redirect(
          pathname,
          redirectTo,
          LOG_TEXT.access.needs(needs.join(" or "), embedded),
        ),
      );
    }
  }, [content, redirectTo, pathname, navbarTab, sidebarItem]);

  return {
    items: access.tree,
    tabs,
    hasNavbar: content === "ready" && tabs.length > 0 && !isFocusedPage,
    content,
    retry: access.retry,
    redirectTo,
  };
}
