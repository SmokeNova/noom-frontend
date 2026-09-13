"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "./keys";

/**
 * The small, shared boundary between a successful write and stale reads.
 *
 * A mutation should name the resource it changed; this hook handles the query
 * wiring and refetches active observers without replacing the current route.
 */
export function useAppDataInvalidation() {
  const queryClient = useQueryClient();

  const me = useCallback(
    () => queryClient.invalidateQueries({ queryKey: queryKeys.me }),
    [queryClient],
  );

  const video = useCallback(
    (videoId: string) =>
      queryClient.invalidateQueries({ queryKey: queryKeys.video(videoId) }),
    [queryClient],
  );

  /** A session boundary is the one time every user-scoped result must go. */
  const clearAll = useCallback(() => queryClient.clear(), [queryClient]);

  return { me, video, clearAll };
}
