"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/** Client cache for transcript generation/polling and related video queries. */
export function QueryProvider({ children }: { children: React.ReactNode }) {
  /**
   * Per mounted app tree, never module-scoped. Client Components are also
   * rendered on the server for the initial response, where a module-level
   * QueryClient could leak one request's cache into another user's render.
   */
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 10_000, refetchOnWindowFocus: true, retry: 1 },
        },
      }),
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
