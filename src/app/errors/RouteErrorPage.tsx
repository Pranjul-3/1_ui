import { useRouteError } from "react-router";
import { logger } from "@/shared/lib";
import { ErrorPage } from "./ErrorPage";

/**
 * React Router catches errors in routes itself (and would show its own technical screen): this replaces
 * it with the friendly page. Navigating to another page clears it.
 */
export function RouteErrorPage({
  fullScreen = false,
}: {
  fullScreen?: boolean;
}) {
  logger.error(useRouteError());
  return <ErrorPage fullScreen={fullScreen} />;
}
