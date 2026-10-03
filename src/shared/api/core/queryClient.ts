import { QueryClient } from "@tanstack/react-query";
import { isApiError } from "./types";

const MAX_RETRIES = 2;

/** Client errors (4xx) won't succeed on retry; only retry network/server failures. */
const shouldRetry = (failureCount: number, error: unknown) =>
  failureCount < MAX_RETRIES && !(isApiError(error) && error.status >= 400 && error.status < 500);

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
      mutations: {
        retry: false,
      },
    },
  });
