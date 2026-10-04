import type { ApiServerName } from "./config";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue>;

/** Every failed request is turned into this, whether it came from the network, the server or a mock. */
export class ApiError extends Error {
  readonly status: number;
  /** Parsed error body from the server, if any. */
  readonly details: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;

/** What a dummy (mock) response receives: the same inputs the real request would send. */
export interface MockRequest<TBody, TParams> {
  params: TParams;
  body: TBody;
  query: QueryParams | undefined;
}

export type MockResolver<TResponse, TBody, TParams> = (request: MockRequest<TBody, TParams>) => TResponse | Promise<TResponse>;

/**
 * One API endpoint: real path + types. Dummy responses live in `shared/api/mocks` and are
 * registered by endpoint key, so endpoints never reference mock code.
 */
export interface Endpoint<TResponse, TBody = undefined, TParams = undefined> {
  /** Root of the TanStack query key; also used to invalidate every query of this endpoint. */
  key: string;
  method: HttpMethod;
  /** Path relative to VITE_API_BASE_URL, exactly as the backend expects it. */
  path: (params: TParams) => string;
  /** Turns the raw JSON of a live response into `TResponse` (normalise odd shapes here). */
  parse?: (raw: unknown) => TResponse;
  /** Value to use when the server answers 404 instead of throwing (e.g. "no items" lists). */
  onNotFound?: () => TResponse;
  /**
   * Turns the typed body into what goes over the wire (e.g. FormData for file uploads).
   * Mocks always receive the typed body, never the encoded one.
   */
  encode?: (body: TBody) => FormData | object;
  /**
   * Always send the real request first (visible in the browser's Network tab). If it fails while
   * mocks are on, the mock response is used instead. Endpoints without this flag use the mock directly.
   */
  liveFirst?: boolean;
  /** Backend that serves this endpoint (see API_SERVERS in config.ts). Default: "main". */
  server?: ApiServerName;
}

type ParamsArg<TParams> = [TParams] extends [undefined] ? { params?: undefined } : { params: TParams };
type BodyArg<TBody> = [TBody] extends [undefined] ? { body?: undefined } : { body: TBody };

/** Arguments for calling an endpoint; `params` / `body` are required only when the endpoint has them. */
export type CallArgs<TBody, TParams> = ParamsArg<TParams> &
  BodyArg<TBody> & {
    query?: QueryParams;
    headers?: Record<string, string>;
    signal?: AbortSignal;
  };
