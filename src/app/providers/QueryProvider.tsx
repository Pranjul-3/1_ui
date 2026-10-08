import type { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/shared/api";

export function QueryProvider({ children }: { children: ReactNode }) {
  // The shared client: Redux listeners use the same cache (see fetchApiQuery).
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
