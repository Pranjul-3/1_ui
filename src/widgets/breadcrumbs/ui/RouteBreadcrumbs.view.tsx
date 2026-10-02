import { Breadcrumb } from "@/shared/ui/reusablecomponent/breadcrumb";
import { useRouteBreadcrumbs } from "./RouteBreadcrumbs.hook";
import type { RouteBreadcrumbsProps } from "./RouteBreadcrumbs.types";

/** Breadcrumb for the current URL, shown on every page. Add `handle: { breadcrumb }` to a route to include it. */
export function RouteBreadcrumbs({ className }: RouteBreadcrumbsProps) {
  const items = useRouteBreadcrumbs();
  return <Breadcrumb items={items} minItems={1} className={className} />;
}
