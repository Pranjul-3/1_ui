import { logger } from "@/shared/lib/logger";
import { API_TEXT, LOG_TEXT } from "@/shared/config/constants";
import { IS_PROD_BUILD } from "./config";
import { checkContract } from "./contract";
import { httpRequest } from "./http";
import { findMock, runMock } from "./mock";
import { ApiError, type CallArgs, type Endpoint } from "./types";

/** Declares an endpoint with full typing (response, body, path params). */
export const defineEndpoint = <
  TResponse,
  TBody = undefined,
  TParams = undefined,
>(
  endpoint: Endpoint<TResponse, TBody, TParams>,
): Endpoint<TResponse, TBody, TParams> => endpoint;

/**
 * Calls an endpoint. Callers never know which one answered:
 * - the real request is ALWAYS sent first (so every call shows in the browser's Network tab)
 * - if it fails while mocks are on and the endpoint has a mock, the mock answers instead
 */
export async function callEndpoint<TResponse, TBody, TParams>(
  endpoint: Endpoint<TResponse, TBody, TParams>,
  args: CallArgs<TBody, TParams>,
): Promise<TResponse> {
  // `params` / `body` are only optional in the type when the endpoint has none.
  const params = args.params as TParams;
  const body = args.body as TBody;

  // Only used as a fallback (mocks off → never).
  const mock = findMock(endpoint);
  const useMock = () =>
    runMock(
      () =>
        (mock as NonNullable<typeof mock>)({ params, body, query: args.query }),
      args.signal,
    );
  try {
    const raw = await httpRequest({
      method: endpoint.method,
      server: endpoint.server,
      path: endpoint.path(params),
      query: args.query,
      body:
        body !== undefined && endpoint.encode ? endpoint.encode(body) : body,
      headers: args.headers,
      signal: args.signal,
    });
    // Dev: report where the response differs from what our code reads (never changes it).
    if (!IS_PROD_BUILD && endpoint.contract)
      checkContract(endpoint.key, raw, endpoint.contract);
    // Without a parser we trust the backend contract described by `TResponse`.
    return endpoint.parse ? endpoint.parse(raw) : (raw as TResponse);
  } catch (error) {
    // The caller cancelled (page left, newer request): not a failure.
    if (args.signal?.aborted) throw error;
    // No server reached (offline / no backend yet) and the mock will answer: just the one "using mock"
    // line below. Anything else — a real answer from the server — gets the full story: method, path,
    // status, message and the server's body.
    const noResponse =
      error instanceof ApiError &&
      error.message === API_TEXT.network &&
      error.details === undefined;
    if (!(noResponse && mock))
      logger.error(
        LOG_TEXT.api.failed(
          endpoint.method,
          endpoint.path(params),
          error instanceof ApiError ? error.status : 0,
          error instanceof Error ? error.message : String(error),
        ),
        error instanceof ApiError ? error.details : error,
      );
    if (
      error instanceof ApiError &&
      error.status === 404 &&
      endpoint.onNotFound
    )
      return endpoint.onNotFound();
    // Real backend not reachable / failing yet: answer with the mock.
    if (mock) {
      logger.warn(LOG_TEXT.api.mockFallback(endpoint.method, endpoint.key));
      return useMock();
    }
    throw error;
  }
}
