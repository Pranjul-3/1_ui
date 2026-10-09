import type { Params } from "react-router";

/** Label for a route's breadcrumb: fixed text, or built from URL params (e.g. `/campaign/:id`). */
export type BreadcrumbLabel = string | ((params: Params<string>) => string);

/** Typed `handle` for route objects. Put it on every route that should appear in the breadcrumb. */
export interface RouteHandle {
  breadcrumb?: BreadcrumbLabel;
  /** A focused page (create / edit): the navbar tabs are hidden, so the user can't jump to another tab mid-way. */
  hideNavbar?: boolean;
}

/** Narrowing guard, since react-router types `handle` as `unknown`. */
export const isRouteHandle = (handle: unknown): handle is RouteHandle =>
  typeof handle === "object" && handle !== null && "breadcrumb" in handle;
