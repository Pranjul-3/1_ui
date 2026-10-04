import { API_TEXT } from "@/shared/config/constants";
import { httpRequest } from "./http";
import { findMock, runMock } from "./mock";
import { ApiError, type CallArgs, type Endpoint } from "./types";

/** Declares an endpoint with full typing (response, body, path params). */
export const defineEndpoint = <TResponse, TBody = undefined, TParams = undefined>(
  endpoint: Endpoint<TResponse, TBody, TParams>,
): Endpoint<TResponse, TBody, TParams> => endpoint;

/**
 * Calls an endpoint. Callers never know which one answered:
 * - mocks on, endpoint has a mock: the mock (or, for `liveFirst` endpoints, the real backend first, mock if it fails)
 * - otherwise: the real backend
 */
export async function callEndpoint<TResponse, TBody, TParams>(
  endpoint: Endpoint<TResponse, TBody, TParams>,
  args: CallArgs<TBody, TParams>,
): Promise<TResponse> {
  // `params` / `body` are only optional in the type when the endpoint has none.
  const params = args.params as TParams;
  const body = args.body as TBody;

  const mock = findMock(endpoint);
  const useMock = () => runMock(() => (mock as NonNullable<typeof mock>)({ params, body, query: args.query }), args.signal);
  if (mock && !endpoint.liveFirst) return useMock();

  try {
    const raw = await httpRequest({
      method: endpoint.method,
      server: endpoint.server,
      path: endpoint.path(params),
      query: args.query,
      body: body !== undefined && endpoint.encode ? endpoint.encode(body) : body,
      headers: args.headers,
      signal: args.signal,
    });
    // Without a parser we trust the backend contract described by `TResponse`.
    return endpoint.parse ? endpoint.parse(raw) : (raw as TResponse);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404 && endpoint.onNotFound) return endpoint.onNotFound();
    // Real backend not reachable / failing yet: answer with the mock (never for caller cancellations).
    if (mock && endpoint.liveFirst && !args.signal?.aborted) {
      console.warn(API_TEXT.mockFallback(endpoint.method, endpoint.key), error);
      return useMock();
    }
    throw error;
  }
}
