import { API_CONFIG } from "./config";
import { ApiError, type Endpoint, type MockResolver } from "./types";

export const delay = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

/** Throw from a mock to simulate a server error with the same shape the real backend returns. */
export function mockError(
  status: number,
  message: string,
  details: Record<string, unknown> = {},
): never {
  throw new ApiError(status, message, { message, ...details });
}

type AnyMockResolver = MockResolver<unknown, never, never>;

/** endpoint.key → dummy response. Filled only by `shared/api/mocks` (loaded in mock mode). */
const registry = new Map<string, AnyMockResolver>();

/** Register a dummy response for an endpoint; fully typed against the endpoint. */
export function registerMock<TResponse, TBody, TParams>(
  endpoint: Endpoint<TResponse, TBody, TParams>,
  resolver: MockResolver<TResponse, TBody, TParams>,
): void {
  registry.set(endpoint.key, resolver as unknown as AnyMockResolver);
}

/** The registered mock for an endpoint, when mock mode is on. */
export function findMock<TResponse, TBody, TParams>(
  endpoint: Endpoint<TResponse, TBody, TParams>,
): MockResolver<TResponse, TBody, TParams> | undefined {
  if (!API_CONFIG.useMocks) return undefined;
  return registry.get(endpoint.key) as unknown as
    MockResolver<TResponse, TBody, TParams> | undefined;
}

/** Runs a mock with latency, returning a copy so callers can't mutate the mock data. */
export async function runMock<T>(
  resolve: () => T | Promise<T>,
  signal?: AbortSignal,
): Promise<T> {
  await delay(API_CONFIG.mockDelayMs, signal);
  return structuredClone(await resolve());
}
