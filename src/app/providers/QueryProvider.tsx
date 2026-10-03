import { useState, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { configureApiClient, createQueryClient } from "@/shared/api";
import { MOCK_USER } from "@/shared/config/constants";

// Headers sent with every request (warcs: getAuthHeaders). Replace MOCK_USER with the logged-in user once auth exists.
configureApiClient({
  getHeaders: () => ({ "tuc-id": String(MOCK_USER.accountId), "user-id": String(MOCK_USER.accountId) }),
});

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
