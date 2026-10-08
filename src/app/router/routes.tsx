import { Navigate, type RouteObject } from "react-router";
import { DEFAULT_ROUTE, ROUTE_PATHS } from "@/shared/config/navigation";
import { RouteErrorPage } from "../errors";
import { MainLayout } from "../layouts/MainLayout";
import { campaignRoutes } from "./routes/campaign.routes";
import { embeddedSignupRoutes } from "./routes/embeddedSignup.routes";
import { templateRoutes } from "./routes/template.routes";

export const routes: RouteObject[] = [
  {
    path: ROUTE_PATHS.root,
    element: <MainLayout />,
    // The layout itself failed: friendly page over the whole window.
    errorElement: <RouteErrorPage fullScreen />,
    children: [
      {
        // A page failed: friendly page inside the layout (app bar / sidebar / navbar keep working).
        errorElement: <RouteErrorPage />,
        children: [
          { index: true, element: <Navigate to={DEFAULT_ROUTE} replace /> },
          ...embeddedSignupRoutes,
          ...templateRoutes,
          ...campaignRoutes,
          { path: "*", element: <Navigate to={DEFAULT_ROUTE} replace /> },
        ],
      },
    ],
  },
];
