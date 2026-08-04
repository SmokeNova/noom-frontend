import type { ApiWatchVideo } from "@/lib/api/client";

/**
 * The five outcomes of asking for a video by slug, and the mapping from what the
 * API answered onto them.
 *
 * Split out of `watch.ts` so it carries no `server-only` import and can be
 * tested directly. That is worth doing for this particular function: it is the
 * last hop of the §9.4 access model into the UI, and every one of these branches
 * decides which screen a stranger sees.
 */
export type WatchResult =
  | { state: "ok"; video: ApiWatchVideo }
  /** Restricted, and nobody is signed in (§9.4). */
  | { state: "auth_required" }
  /** Password-protected and the cookie is missing or stale. */
  | { state: "password_required" }
  | { state: "expired" }
  /** No such slug, private, or restricted-without-a-grant. All the same answer. */
  | { state: "not_found" };

/**
 * Maps a refusal onto a screen.
 *
 * The 403 branch reads the machine code rather than trusting the status,
 * deliberately: `password_required` is the only 403 this route sends **today**,
 * and a future one would otherwise render a password box that cannot possibly
 * help. Unrecognised refusals collapse to `not_found`, which is the safe
 * direction — it shows less, never more.
 */
export function watchResultForStatus(status: number, code: string | undefined): WatchResult {
  if (status === 401) return { state: "auth_required" };
  if (status === 410) return { state: "expired" };
  if (status === 403 && code === "password_required") return { state: "password_required" };
  return { state: "not_found" };
}
