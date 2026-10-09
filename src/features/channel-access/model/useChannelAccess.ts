import { useMemo } from "react";
import {
  activeChannelsOf,
  findChannel,
  useTuc,
  type ChannelName,
} from "@/shared/api/channels";
import {
  NAVIGATION_TREE,
  filterNavigation,
  type ChannelRequirement,
  type NavItem,
} from "@/shared/config/navigation";
import { CURRENT_TUC_ID } from "@/shared/config/session";

/**
 * What the user may open, from the channels active on their TUC (GET tucs/{tucId}): which channels they
 * have, and the sidebar / navbar tree with everything else removed.
 */
export function useChannelAccess() {
  const tuc = useTuc(CURRENT_TUC_ID);
  const access = useMemo(() => {
    const active = activeChannelsOf(tuc.data);
    const has = (name: ChannelName) => !!findChannel(active, name);
    const embeddedSignup =
      findChannel(active, "WHATSAPP")?.is_embedded === true;
    const allows = (r: ChannelRequirement) =>
      (!r.channels || r.channels.some(has)) &&
      (!r.embeddedSignup || embeddedSignup);
    return { has, allows, tree: filterNavigation(NAVIGATION_TREE, allows) };
  }, [tuc.data]);

  return {
    isLoading: tuc.isPending,
    isError: tuc.isError,
    retry: () => void tuc.refetch(),
    ...access,
  };
}

export type ChannelAccess = ReturnType<typeof useChannelAccess>;

/**
 * Where to send a URL the user may not open: the first tab they have under the same sidebar item, else
 * the first page they have. Null when the URL is fine (or there is nowhere to go).
 */
export function redirectFor(
  tree: readonly NavItem[],
  sidebarId: string | undefined,
  tabId: string | undefined,
): string | null {
  if (!sidebarId) return null;
  const item = tree.find((i) => i.id === sidebarId);
  if (!item) return tree[0]?.path ?? null;
  if (tabId && item.tabs && !item.tabs.some((t) => t.id === tabId))
    return item.tabs[0]?.path ?? null;
  return null;
}
