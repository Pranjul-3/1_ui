import type { RouteObject } from "react-router";
import { NAV_LABELS } from "@/shared/config/constants";
import { ROUTE_PATHS, type RouteHandle } from "@/shared/config/navigation";

export const campaignRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.campaign,
    lazy: () => import("@/pages/campaign").then((m) => ({ Component: m.CampaignPage })),
    handle: { breadcrumb: NAV_LABELS.campaign } satisfies RouteHandle,
  },
];
