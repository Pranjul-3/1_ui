import { Navigate, Outlet, type RouteObject } from "react-router";
import { NAV_LABELS } from "@/shared/config/constants";
import { ROUTE_PATHS, type RouteHandle } from "@/shared/config/navigation";

// Pages load on first visit. Nested so the breadcrumb reads "Template › RCS › Create".
const loadEditor = () => import("@/pages/template-rcs-editor").then((m) => ({ Component: m.TemplateRcsEditorPage }));
const loadWaEditor = () => import("@/pages/template-whatsapp-editor").then((m) => ({ Component: m.TemplateWhatsappEditorPage }));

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
            handle: { breadcrumb: NAV_LABELS.templateRcsCreate, hideNavbar: true } satisfies RouteHandle,
          },
          {
            path: ROUTE_PATHS.templateRcsEdit,
            lazy: loadEditor,
            handle: { breadcrumb: (params) => NAV_LABELS.templateRcsEdit(params.id ?? ""), hideNavbar: true } satisfies RouteHandle,
          },
        ],
      },
      {
        path: ROUTE_PATHS.templateWhatsapp,
        element: <Outlet />,
        handle: { breadcrumb: NAV_LABELS.templateWhatsapp } satisfies RouteHandle,
        children: [
          { index: true, lazy: () => import("@/pages/template-whatsapp").then((m) => ({ Component: m.TemplateWhatsappPage })) },
          {
            path: ROUTE_PATHS.templateWhatsappCreate,
            lazy: loadWaEditor,
            handle: { breadcrumb: NAV_LABELS.templateWhatsappCreate, hideNavbar: true } satisfies RouteHandle,
          },
          {
            path: ROUTE_PATHS.templateWhatsappEdit,
            lazy: loadWaEditor,
            handle: { breadcrumb: (params) => NAV_LABELS.templateWhatsappEdit(params.id ?? ""), hideNavbar: true } satisfies RouteHandle,
          },
        ],
      },
    ],
  },
];
