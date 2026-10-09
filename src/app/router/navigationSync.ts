import type { createBrowserRouter } from "react-router";
import { resolveNavigation } from "@/shared/config/navigation";
import { routeChanged } from "@/shared/slices";
import type { store as appStore } from "../providers/store";

type AppRouter = ReturnType<typeof createBrowserRouter>;

/**
 * Every URL change goes to Redux straight from the router (outside React), so slices that clear when the
 * user leaves their pages are already cleared before the next page renders. Also once for the first URL.
 */
export function syncNavigation(router: AppRouter, store: typeof appStore): () => void {
  let lastPathname = router.state.location.pathname;
  store.dispatch(routeChanged(resolveNavigation(lastPathname)));
  return router.subscribe(({ location }) => {
    if (location.pathname === lastPathname) return;
    lastPathname = location.pathname;
    store.dispatch(routeChanged(resolveNavigation(location.pathname)));
  });
}
