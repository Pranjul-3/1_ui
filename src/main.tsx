import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { API_CONFIG } from "@/shared/api";
import { App } from "./app/App";
import "./app/styles/index.css";

async function start() {
  // Dummy API responses (shared/api/mocks) load only in mock mode. `import.meta.env.MODE` is replaced at
  // build time, so in a production build this line disappears and the mocks are not bundled at all.
  if (import.meta.env.MODE !== "prod" && API_CONFIG.useMocks)
    await import("@/shared/api/mocks");

  createRoot(document.getElementById("app")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start();
