import "server-only";
import { cache } from "react";
import { apiFetch } from "@/lib/api/server";
import { watchResultForStatus, type WatchResult } from "@/lib/api/watch-result";
import type { ApiWatchVideo } from "@/lib/api/client";

export type { WatchResult };

/**
 * Reading a video by its public slug, from the server.
 *
 * The API answers a refusal with a status and a machine code rather than a body,
 * and each refusal is a **different screen** — sign in, type the password, the
 * link has expired, no such video. So this returns a union rather than throwing:
 * a 401 here is an ordinary answer with a page behind it, exactly as it is for
 * `GET /me`, and an exception would turn four designed states into one crash.
 *
 * `cache()` memoizes per render so `generateMetadata` and the page itself are
 * one request, not two — and, more to the point, so they cannot disagree about
 * whether the caller is allowed in.
 */
export const getWatchVideo = cache(async (slug: string): Promise<WatchResult> => {
  const response = await apiFetch(`/watch/${encodeURIComponent(slug)}`);

  if (response.ok) return { state: "ok", video: (await response.json()) as ApiWatchVideo };

  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  return watchResultForStatus(response.status, body?.error);
});
