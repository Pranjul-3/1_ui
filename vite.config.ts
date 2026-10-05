import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Where the APP itself runs (the address you open in the browser).
 * "0.0.0.0" = reachable on every IP of this machine (e.g. http://10.0.0.5:5173); "localhost" = this machine only.
 * Used by `npm run dev` and `npm run preview` (the built app).
 * The BACKEND address is separate: src/shared/api/core/config.ts.
 */
const APP_HOST = "0.0.0.0";
const APP_PORT = 5173;

export default defineConfig({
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
        manualChunks: (id) => (id.includes("node_modules/libphonenumber-js") ? "phone-metadata" : undefined),
      },
    },
  },
});
