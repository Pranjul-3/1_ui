const env = import.meta.env;

/**
 * Every backend the app talks to (same split as warcs-ui).
 *
 * TO GO LIVE: put the real address in `placeholder` below (or set the `.env.local` variable named
 * in `envVar`, which wins). Nothing else changes: endpoints only say which server they use.
 *
 * The placeholders are unused local ports, so requests fail at once (connection refused) and
 * "liveFirst" endpoints fall back to their mock response.
 *
 * To add a server: add one entry here, then use `server: "<name>"` on its endpoints.
 */
export const API_SERVERS = {
  /** Normal APIs. */
  main: { envVar: "VITE_API_BASE_URL", placeholder: "http://127.0.0.1:65000/" },
} as const satisfies Record<string, { envVar: string; placeholder: string }>;

export type ApiServerName = keyof typeof API_SERVERS;

const envString = (name: string): string | undefined => {
  const value: unknown = env[name];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
};

/** Resolved base URL per server: `.env.local` value, else the placeholder above. */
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
  /** Dummy responses until the backend is available. Set VITE_USE_MOCK_API=false to go live. */
  useMocks: env.VITE_USE_MOCK_API !== "false",
  timeoutMs: Number(env.VITE_API_TIMEOUT_MS) || 10_000,
  /** Simulated network latency for dummy responses. */
  mockDelayMs: 600,
} as const;
