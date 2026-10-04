const env = import.meta.env;

/**
 * Backend address. PLACEHOLDER: the real IP / port is not known yet, so requests to it fail
 * (connection refused) and the "live first" endpoints fall back to their mock response.
 * When the real backend is known, replace only this value (or set VITE_API_BASE_URL in .env.local).
 */
export const DEFAULT_API_BASE_URL = "http://127.0.0.1:65000/";

export const API_CONFIG = {
  baseUrl: env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL,
  /** Dummy responses until the backend is available. Set VITE_USE_MOCK_API=false to go live. */
  useMocks: env.VITE_USE_MOCK_API !== "false",
  timeoutMs: Number(env.VITE_API_TIMEOUT_MS) || 10_000,
  /** Simulated network latency for dummy responses. */
  mockDelayMs: 600,
} as const;
