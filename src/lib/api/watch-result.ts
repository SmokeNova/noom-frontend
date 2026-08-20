import type { ApiWatchVideo } from "@/lib/api/client";

/** Link videos resolve; every refusal is deliberately the same not-found state. */
export type WatchResult =
  | { state: "ok"; video: ApiWatchVideo }
  | { state: "not_found" };

export function watchResultForStatus(): WatchResult {
  return { state: "not_found" };
}
