import type { RouteObject } from "react-router";
import { EmbeddedSignupPage } from "@/pages/embedded-signup";
import { NAV_LABELS } from "@/shared/config/constants";
import { ROUTE_PATHS, type RouteHandle } from "@/shared/config/navigation";

export const embeddedSignupRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.embeddedSignup,
    element: <EmbeddedSignupPage />,
    handle: { breadcrumb: NAV_LABELS.embeddedSignup } satisfies RouteHandle,
  },
];
