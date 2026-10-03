const env = import.meta.env;

export const API_CONFIG = {
  baseUrl: env.VITE_API_BASE_URL ?? "",
  /** Dummy responses until the backend is available. Set VITE_USE_MOCK_API=false to go live. */
  useMocks: env.VITE_USE_MOCK_API !== "false",
  timeoutMs: Number(env.VITE_API_TIMEOUT_MS) || 10_000,
  /** Simulated network latency for dummy responses. */
  mockDelayMs: 600,
} as const;
