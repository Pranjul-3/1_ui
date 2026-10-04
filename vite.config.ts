import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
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
