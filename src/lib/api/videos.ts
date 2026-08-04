import "server-only";
import { cache } from "react";
import { apiJson } from "@/lib/api/server";
import type { ApiVideo, ApiVideoPage } from "@/lib/api/client";
import type { Video, VideoPrivacy } from "@/lib/types";

/**
 * Reading the signed-in user's library from the server.
 *
 * `cache()` memoizes per render, which is what lets the `(app)` layout compute
 * sidebar counts from the same fetch the library page filters — one request,
 * not two, on every navigation inside the group.
 *
 * **It fetches the whole library rather than a filtered page**, and that is a
 * deliberate consequence of `QUOTAS.maxVideosPerUser: 10`: every user's entire
 * library fits in one request, so filtering it in memory is exact and free,
 * while a server round trip per filter change would not be. The API's `filter`
 * and `q` parameters exist and are correct — they are what this switches to the
 * day the quota stops fitting on one page.
 */
const PAGE_LIMIT = 50;

export const getMyVideos = cache(async (): Promise<Video[]> => {
  const page = await apiJson<ApiVideoPage>(`/videos?limit=${PAGE_LIMIT}`);
  return page.videos.map(toVideo);
});

export const getMyVideo = cache(async (id: string): Promise<Video | null> => {
  try {
    return toVideo(await apiJson<ApiVideo>(`/videos/${id}`));
  } catch {
    // 404 for someone else's video as well as for a missing one — the API does
    // not distinguish, deliberately, so neither can this.
    return null;
  }
});

/**
 * Maps the API's shape onto the view model the library components already speak.
 *
 * An adapter rather than a rewrite: the cards, rows, badges and filters were
 * built against `Video` and none of them care where it came from. This is the
 * seam `mock-data.ts` was always standing in for.
 */
export function toVideo(video: ApiVideo): Video {
  const durationSeconds = Math.round(video.durationMs / 1000);

  return {
    id: video.id,
    slug: video.slug,
    title: video.title,
    // The prototype's placeholder thumbnails show a short code. Kept for videos
    // whose poster frame never arrived, so the tile is never blank.
    code: video.slug.slice(0, 6).toUpperCase(),
    durationLabel: formatDuration(durationSeconds),
    durationSeconds,
    views: video.viewCount,
    createdAtLabel: formatCreatedAt(video.createdAt),
    privacy: toPrivacy(video.visibility),
    folderId: video.folderId ?? "",
    summary: video.description ?? "",
    thumbnailUrl: video.thumbnailUrl,
    playbackUrl: video.playbackUrl,
    status: video.status,
    sizeBytes: video.sizeBytes,
    mimeType: video.mimeType,
    allowComments: video.allowComments,
    allowDownload: video.allowDownload,
    expiresAt: video.expiresAt,
    hasPassword: video.hasPassword,
    uniqueViews: video.uniqueViewCount,
    commentCount: video.commentCount,
  };
}

/**
 * `restricted` is the API's name for "only these email addresses"; the UI has
 * always called that `emails`. Renaming either side would be churn for its own
 * sake, so the mapping lives here, in the one place both vocabularies meet.
 */
function toPrivacy(visibility: ApiVideo["visibility"]): VideoPrivacy {
  return visibility === "restricted" ? "emails" : visibility;
}

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Relative for the first week, absolute after — which is how someone actually
 * thinks about a library. "3 days ago" is useful; "94 days ago" is arithmetic.
 */
function formatCreatedAt(iso: string): string {
  const then = new Date(iso);
  const days = Math.floor((Date.now() - then.getTime()) / (24 * 60 * 60 * 1000));

  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return then.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    ...(then.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }),
  });
}
