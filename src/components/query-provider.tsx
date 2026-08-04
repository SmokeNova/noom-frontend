"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/**
 * TanStack Query, added at Phase 5 and not before.
 *
 * The reason it was deliberately absent until now is worth keeping: the library,
 * the video page and the sidebar are all server-rendered, delete is a Server
 * Action, and the upload flow has bespoke retry logic a query cache would not
 * improve. There was one client-owned mutable thing in the app, and it did not
 * need a cache.
 *
 * Comments are different in kind. They are polled every 15 seconds while the tab
 * is focused (§10.4 — polling rather than websockets, which is now a choice
 * rather than a constraint), posted optimistically, and reacted to from two
 * places at once. That is a cache, a refetch policy and an invalidation story,
 * and hand-rolling those three is how you end up with a bespoke cache with none
 * of the edge cases handled.
 */
export function QueryProvider({ children }: { children: React.ReactNode }) {
  /**
   * Created in state, not at module scope. A module-level client is shared by
   * every request the server handles, which on a server-rendered page means one
   * user's comments can be served to the next — the single most-cited bug in
   * TanStack's own Next.js guidance.
   */
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            /**
             * Ten seconds against a fifteen-second poll: a remount inside the
             * window reuses what is on screen instead of flashing a spinner,
             * and anything older is refetched.
             */
            staleTime: 10_000,
            refetchOnWindowFocus: true,
            retry: 1,
          },
        },
      }),
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
