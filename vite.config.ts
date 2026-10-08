import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Where the APP itself runs (the address you open in the browser).
 * "0.0.0.0" = reachable on every IP of this machine (e.g. http://10.0.0.5:5173); "localhost" = this machine only.
 * Used by `npm run dev` and `npm run preview` (the built app).
 * The BACKEND address is separate: src/shared/api/core/config.ts.
 */
const APP_HOST = "0.0.0.0";
const APP_PORT = 5173;

/** Mode of the production build (`npm run build:prod`); its settings live in `.env.prod`. */
const PROD_MODE = "prod";

/** A production build without a real backend URL would ship a broken app: stop the build instead. */
function assertProdEnv(mode: string) {
  if (mode !== PROD_MODE) return;
  const url =
    loadEnv(mode, process.cwd(), "VITE_").VITE_API_BASE_URL?.trim() ?? "";
  if (!/^https?:\/\/\S+$/.test(url))
    throw new Error(
      `[build:${PROD_MODE}] Set VITE_API_BASE_URL in .env.${PROD_MODE} to the production backend URL (got "${url}").`,
    );
}

export default defineConfig(({ mode }) => {
  assertProdEnv(mode);
  return {
    server: { host: APP_HOST, port: APP_PORT, strictPort: true },
    preview: { host: APP_HOST, port: APP_PORT, strictPort: true },
    plugins: [react()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    build: {
      rollupOptions: {
        output: {
          // Phone-number metadata is only needed by the template editors: keep it out of the main bundle.
          manualChunks: (id) =>
            id.includes("node_modules/libphonenumber-js")
              ? "phone-metadata"
              : undefined,
        },
      },
    },
  };
});
