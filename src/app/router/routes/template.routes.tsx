import { Navigate, Outlet, type RouteObject } from "react-router";
import { NAV_LABELS } from "@/shared/config/constants";
import { ROUTE_PATHS, type RouteHandle } from "@/shared/config/navigation";

// Pages load on first visit. Nested so the breadcrumb reads "Template › RCS › Create".
const loadEditor = () => import("@/pages/template-rcs-editor").then((m) => ({ Component: m.TemplateRcsEditorPage }));

export const templateRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.template,
    element: <Outlet />,
    handle: { breadcrumb: NAV_LABELS.template } satisfies RouteHandle,
    children: [
      // Bare /template opens the first tab.
      { index: true, element: <Navigate to={ROUTE_PATHS.templateRcs} replace /> },
      {
        path: ROUTE_PATHS.templateRcs,
        element: <Outlet />,
        handle: { breadcrumb: NAV_LABELS.templateRcs } satisfies RouteHandle,
        children: [
          { index: true, lazy: () => import("@/pages/template-rcs").then((m) => ({ Component: m.TemplateRcsPage })) },
          {
            path: ROUTE_PATHS.templateRcsCreate,
            lazy: loadEditor,
            handle: { breadcrumb: NAV_LABELS.templateRcsCreate } satisfies RouteHandle,
          },
          {
            path: ROUTE_PATHS.templateRcsEdit,
            lazy: loadEditor,
            handle: { breadcrumb: (params) => NAV_LABELS.templateRcsEdit(params.id ?? "") } satisfies RouteHandle,
          },
        ],
      },
      {
        path: ROUTE_PATHS.templateWhatsapp,
        lazy: () => import("@/pages/template-whatsapp").then((m) => ({ Component: m.TemplateWhatsappPage })),
        handle: { breadcrumb: NAV_LABELS.templateWhatsapp } satisfies RouteHandle,
      },
    ],
  },
];
