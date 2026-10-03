import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { API_CONFIG } from "@/shared/api";
import { App } from "./app/App";
import "./app/styles/index.css";

async function start() {
  // Dummy API responses (shared/api/mocks) are only loaded in mock mode and are left out of live builds.
  if (API_CONFIG.useMocks) await import("@/shared/api/mocks");

  createRoot(document.getElementById("app")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start();
