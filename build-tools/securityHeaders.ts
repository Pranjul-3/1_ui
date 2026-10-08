import type { Plugin } from "vite";

/**
 * Production only: puts a Content-Security-Policy (and a referrer policy) into index.html, so the
 * browser only runs our own scripts and only talks to the backend and Facebook (embedded signup).
 *
 * What the app loads from outside, and why:
 *   - the backend (VITE_API_BASE_URL)                → API calls
 *   - connect.facebook.net / *.facebook.com          → embedded signup SDK, its popup and frames
 *   - any https image / video                        → template media previews (user-supplied URLs)
 * Add an origin here when the app starts loading something new from outside.
 */
export function securityHeaders(options: { apiBaseUrl: string }): Plugin {
  const api = new URL(options.apiBaseUrl);
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "https://connect.facebook.net"],
    // React sets inline `style` attributes (positions, sizes); no inline <style> / <script> is needed otherwise.
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", "https:"],
    "media-src": ["'self'", "blob:", "https:"],
    "font-src": ["'self'", "data:"],
    "connect-src": [
      "'self'",
      api.origin,
      "https://*.facebook.com",
      "https://connect.facebook.net",
    ],
    "frame-src": ["https://*.facebook.com"],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
  };
  // Only when the backend itself is https: http:// calls would break otherwise.
  const upgrade =
    api.protocol === "https:" ? "; upgrade-insecure-requests" : "";
  const csp =
    Object.entries(directives)
      .map(([name, values]) => `${name} ${values.join(" ")}`)
      .join("; ") + upgrade;

  return {
    name: "security-headers",
    apply: "build",
    transformIndexHtml: () => [
      {
        tag: "meta",
        attrs: { "http-equiv": "Content-Security-Policy", content: csp },
        injectTo: "head-prepend",
      },
      {
        tag: "meta",
        attrs: { name: "referrer", content: "strict-origin-when-cross-origin" },
        injectTo: "head-prepend",
      },
    ],
  };
}
