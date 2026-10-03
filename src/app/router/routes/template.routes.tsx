import { Navigate, Outlet, type RouteObject } from "react-router";
import { TemplateRcsPage } from "@/pages/template-rcs";
import { TemplateWhatsappPage } from "@/pages/template-whatsapp";
import { NAV_LABELS } from "@/shared/config/constants";
import { ROUTE_PATHS, type RouteHandle } from "@/shared/config/navigation";

// Nested so the breadcrumb reads "Template › RCS".
export const templateRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.template,
    element: <Outlet />,
    handle: { breadcrumb: NAV_LABELS.template } satisfies RouteHandle,
    children: [
      // Bare /template opens the first tab.
      {
        index: true,
        element: <Navigate to={ROUTE_PATHS.templateRcs} replace />,
      },
      {
        path: ROUTE_PATHS.templateRcs,
        element: <TemplateRcsPage />,
        handle: { breadcrumb: NAV_LABELS.templateRcs } satisfies RouteHandle,
      },
      {
        path: ROUTE_PATHS.templateWhatsapp,
        element: <TemplateWhatsappPage />,
        handle: {
          breadcrumb: NAV_LABELS.templateWhatsapp,
        } satisfies RouteHandle,
      },
    ],
  },
];
