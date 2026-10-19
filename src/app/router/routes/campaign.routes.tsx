import { Outlet, type RouteObject } from "react-router";
import { NAV_LABELS } from "@/shared/config/constants";
import { ROUTE_PATHS, type RouteHandle } from "@/shared/config/navigation";

// Same shape as the template routes: the list, then create / edit / clone pages ("Campaign › Create").
const loadEditor =
  (
    name:
      | "CampaignCreatePage"
      | "CampaignEditPage"
      | "CampaignClonePage"
      | "CampaignReschedulePage"
      | "CampaignPreviewPage",
  ) =>
  () =>
    import("@/pages/campaign-editor").then((m) => ({ Component: m[name] }));

export const campaignRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.campaign,
    element: <Outlet />,
    handle: { breadcrumb: NAV_LABELS.campaign } satisfies RouteHandle,
    children: [
      {
        index: true,
        lazy: () =>
          import("@/pages/campaign").then((m) => ({
            Component: m.CampaignPage,
          })),
      },
      {
        path: ROUTE_PATHS.campaignCreate,
        lazy: loadEditor("CampaignCreatePage"),
        handle: { breadcrumb: NAV_LABELS.campaignCreate } satisfies RouteHandle,
      },
      {
        path: ROUTE_PATHS.campaignEdit,
        lazy: loadEditor("CampaignEditPage"),
        handle: { breadcrumb: NAV_LABELS.campaignEdit } satisfies RouteHandle,
      },
      {
        path: ROUTE_PATHS.campaignClone,
        lazy: loadEditor("CampaignClonePage"),
        handle: { breadcrumb: NAV_LABELS.campaignClone } satisfies RouteHandle,
      },
      {
        path: ROUTE_PATHS.campaignPreview,
        lazy: loadEditor("CampaignPreviewPage"),
        handle: {
          breadcrumb: NAV_LABELS.campaignPreview,
        } satisfies RouteHandle,
      },
      {
        path: ROUTE_PATHS.campaignReport,
        lazy: () =>
          import("@/pages/campaign-report").then((m) => ({
            Component: m.CampaignReportPage,
          })),
        handle: { breadcrumb: NAV_LABELS.campaignReport } satisfies RouteHandle,
      },
      {
        path: ROUTE_PATHS.campaignReschedule,
        lazy: loadEditor("CampaignReschedulePage"),
        handle: {
          breadcrumb: NAV_LABELS.campaignReschedule,
        } satisfies RouteHandle,
      },
    ],
  },
];
