import { createElement, useMemo } from "react";
import { House } from "lucide-react";
import { useMatches } from "react-router";
import { NAV_LABELS } from "@/shared/config/constants";
import { ROUTE_PATHS, isRouteHandle } from "@/shared/config/navigation";
import type { BreadcrumbItem } from "@/shared/ui/reusablecomponent/breadcrumb";

const HOME_CRUMB: BreadcrumbItem = {
  label: NAV_LABELS.home,
  to: ROUTE_PATHS.root,
  icon: createElement(House, { size: 14, "aria-hidden": true }),
  iconOnly: true,
};

/**
 * Home › sidebar item › navbar tab (› deeper pages).
 * Every crumb after Home comes from the `handle.breadcrumb` of a matched route.
 */
export function useRouteBreadcrumbs(): BreadcrumbItem[] {
  const matches = useMatches();

  return useMemo(() => {
    const routeCrumbs = matches.flatMap((match) => {
      if (!isRouteHandle(match.handle) || !match.handle.breadcrumb) return [];
      const { breadcrumb } = match.handle;
      const label = typeof breadcrumb === "function" ? breadcrumb(match.params) : breadcrumb;
      return [{ label, to: match.pathname }];
    });
    return [HOME_CRUMB, ...routeCrumbs];
  }, [matches]);
}
