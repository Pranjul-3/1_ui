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
    // 'unsafe-inline' is needed for the emoji picker (emoji-picker-react renders its own <style> tag).
    // React's `style` props (positions, sizes) don't need it: they are set through the CSSOM, which CSP
    // allows. To drop it, the server must send a per-request nonce (CSP header) and pass it to the picker.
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
