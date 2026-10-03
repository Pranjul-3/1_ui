import { RouterProvider } from "react-router/dom";
import { ToastViewport } from "@/shared/ui/reusablecomponent";
import { QueryProvider } from "./providers/QueryProvider";
import { StoreProvider } from "./providers/StoreProvider";
import { router } from "./router/router";

export function App() {
  return (
    <StoreProvider>
      <QueryProvider>
        <RouterProvider router={router} />
        <ToastViewport />
      </QueryProvider>
    </StoreProvider>
  );
}
