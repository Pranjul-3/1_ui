import type { RouteObject } from "react-router";
import { NAV_LABELS } from "@/shared/config/constants";
import { ROUTE_PATHS, type RouteHandle } from "@/shared/config/navigation";

export const embeddedSignupRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.embeddedSignup,
    // Loaded on first visit (keeps the initial bundle small).
    lazy: () => import("@/pages/embedded-signup").then((m) => ({ Component: m.EmbeddedSignupPage })),
    handle: { breadcrumb: NAV_LABELS.embeddedSignup } satisfies RouteHandle,
  },
];
