import { RouterProvider } from "react-router/dom";
import { StoreProvider } from "./providers/StoreProvider";
import { router } from "./router/router";

export function App() {
  return (
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  );
}
