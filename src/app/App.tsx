import { RouterProvider } from "react-router/dom";
import { ToastViewport } from "@/shared/ui/reusablecomponent";
import { AppErrorBoundary } from "./errors";
import { QueryProvider } from "./providers/QueryProvider";
import { StoreProvider } from "./providers/StoreProvider";
import { router } from "./router/router";

export function App() {
  return (
    // Anything that breaks outside the routes (providers, toasts, …) still gets the friendly page.
    <AppErrorBoundary>
      <StoreProvider>
        <QueryProvider>
          <RouterProvider router={router} />
          <ToastViewport />
        </QueryProvider>
      </StoreProvider>
    </AppErrorBoundary>
  );
}
