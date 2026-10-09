import type { ChannelRequirement, NavItem } from "./navigation.types";

/**
 * The navigation tree the user may see: items and tabs whose channel requirement `allows` rejects are
 * removed, and an item left with no tabs (it had some) goes too. Order is kept.
 */
export function filterNavigation(
  tree: readonly NavItem[],
  allows: (requirement: ChannelRequirement) => boolean,
): NavItem[] {
  return tree.flatMap((item) => {
    if (!allows(item)) return [];
    if (!item.tabs) return [item];
    const tabs = item.tabs.filter(allows);
    return tabs.length ? [{ ...item, tabs }] : [];
  });
}
