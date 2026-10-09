import type { ActiveNavigation, NavItem } from "./navigation.types";
import { NAVIGATION_TREE } from "./navigationTree";

/** `/template` matches `/template` and `/template/rcs`, but not `/templates`. */
export const isPathWithin = (pathname: string, basePath: string): boolean =>
  pathname === basePath || pathname.startsWith(`${basePath}/`);

/** Pure lookup: which sidebar item and navbar tab a URL belongs to. */
export function resolveNavigation(
  pathname: string,
  tree: NavItem[] = NAVIGATION_TREE,
): ActiveNavigation {
  const sidebarItem =
    tree.find((item) => isPathWithin(pathname, item.path)) ?? null;
  const navbarTab =
    sidebarItem?.tabs?.find((tab) => isPathWithin(pathname, tab.path)) ?? null;
  const title = [sidebarItem?.label, navbarTab?.label]
    .filter(Boolean)
    .join(" / ");

  return { pathname, sidebarItem, navbarTab, title };
}
