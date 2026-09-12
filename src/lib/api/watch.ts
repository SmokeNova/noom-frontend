import "server-only";
import { cache } from "react";
import { apiFetch } from "@/lib/api/server";
import type { ApiWatchVideo } from "@/lib/api/client";

export type WatchResult =
  | { state: "ok"; video: ApiWatchVideo }
  | { state: "not_found" };

/**
 * Reads a video by its public slug from the server.
 *
 * Every refusal deliberately becomes the same not-found state. Private,
 * deleted, unfinished, and unknown slugs must be indistinguishable to a viewer,
 * so the page never branches on the API's status or machine code.
 *
 * `cache()` memoizes per render so `generateMetadata` and the page itself make
 * one request and cannot disagree about whether the caller may watch.
 */
export const getWatchVideo = cache(async (slug: string): Promise<WatchResult> => {
  const response = await apiFetch(`/watch/${encodeURIComponent(slug)}`);

  if (response.ok) return { state: "ok", video: (await response.json()) as ApiWatchVideo };

  return { state: "not_found" };
});
