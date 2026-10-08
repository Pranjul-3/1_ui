const env = import.meta.env;

/**
 * The production build (`vite build --mode prod`). Written as `import.meta.env.MODE` on purpose: Vite only
 * replaces that exact expression with a constant, so code behind `!IS_PROD_BUILD` is removed from the
 * production bundle entirely (an alias such as `env.MODE` would stay a runtime check).
 */
export const IS_PROD_BUILD = import.meta.env.MODE === "prod";

/**
 * The backend the app talks to. ONE address serves every API (templates, campaigns, WABA, onboarding...).
 *
 * Set per environment in `1_ui/.env.dev` (npm run dev) and `1_ui/.env.prod` (npm run build:prod).
 * The placeholder is only a fallback for local development (an unused port: calls fail at once and
 * fall back to the dummy responses); a production build refuses to start without a real URL.
 *
 * To add a server: add one entry here, then use `server: "<name>"` on its endpoints.
 */
export const API_SERVERS = {
  /** Normal APIs. */
  // The local fallback address is never compiled into a production build (that one must set the URL).
  main: {
    envVar: "VITE_API_BASE_URL",
    placeholder:
      import.meta.env.MODE === "prod" ? "" : "http://127.0.0.1:65000/",
  },
} as const satisfies Record<string, { envVar: string; placeholder: string }>;

export type ApiServerName = keyof typeof API_SERVERS;

const envString = (name: string): string | undefined => {
  const value: unknown = env[name];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
};

/** Resolved base URL per server: `.env` value, else the placeholder above. */
const serverUrls = Object.fromEntries(
  (Object.keys(API_SERVERS) as ApiServerName[]).map((name) => [
    name,
    envString(API_SERVERS[name].envVar) ?? API_SERVERS[name].placeholder,
  ]),
) as Record<ApiServerName, string>;

export const API_CONFIG = {
  servers: serverUrls,
  /** Server used when an endpoint does not name one. */
  defaultServer: "main" as ApiServerName,
  /** Dummy responses while the backend is not available. Never in a production build, whatever the env says. */
  useMocks: !IS_PROD_BUILD && env.VITE_USE_MOCK_API !== "false",
  timeoutMs: Number(env.VITE_API_TIMEOUT_MS) || 10_000,
  /** Simulated network latency for dummy responses. */
  mockDelayMs: 600,
} as const;
