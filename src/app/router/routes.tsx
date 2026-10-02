import { Navigate, type RouteObject } from "react-router";
import { DEFAULT_ROUTE, ROUTE_PATHS } from "@/shared/config/navigation";
import { MainLayout } from "../layouts/MainLayout";
import { campaignRoutes } from "./routes/campaign.routes";
import { embeddedSignupRoutes } from "./routes/embeddedSignup.routes";
import { templateRoutes } from "./routes/template.routes";

export const routes: RouteObject[] = [
  {
    path: ROUTE_PATHS.root,
    element: <MainLayout />,
    children: [
      { index: true, element: <Navigate to={DEFAULT_ROUTE} replace /> },
      ...embeddedSignupRoutes,
      ...templateRoutes,
      ...campaignRoutes,
      { path: "*", element: <Navigate to={DEFAULT_ROUTE} replace /> },
    ],
  },
];
