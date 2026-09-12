import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { ApiError, apiJson } from "@/lib/api/server";
import type { ApiVideo, ApiVideoPage } from "@/lib/api/client";
import { SIGN_IN_PATH } from "@/lib/auth/routes";
import type { Video } from "@/lib/types";

// The library does not paginate yet. Keep this above the backend's per-user
// video quota (currently 10) or the grid and filter results become incomplete.
const PAGE_LIMIT = 50;

export interface LibraryQuery {
  filter?: "all" | "link" | "private";
  q?: string;
  sort?: VideoSort;
  hasTranscript?: boolean;
}

export type VideoSort = "newest" | "oldest" | "most-viewed" | "longest";

export const getMyVideos = cache(async (query: LibraryQuery = {}): Promise<Video[]> => {
  const params = new URLSearchParams({ limit: String(PAGE_LIMIT) });
  if (query.filter && query.filter !== "all") params.set("filter", query.filter);
  if (query.q) params.set("q", query.q);
  if (query.sort && query.sort !== "newest") params.set("sort", query.sort);
  if (query.hasTranscript !== undefined) params.set("hasTranscript", String(query.hasTranscript));

  try {
    const page = await apiJson<ApiVideoPage>(`/videos?${params.toString()}`);
    return page.videos.map(toVideo);
  } catch (error) {
    // Layouts and pages may render concurrently. Redirect here as well as in
    // the app layout so a revoked session does not surface an expected 401 as
    // a server-render error before the layout's redirect wins the race.
    if (error instanceof ApiError && error.status === 401) redirect(SIGN_IN_PATH);
    throw error;
  }
});

export const getMyVideo = cache(async (id: string): Promise<Video | null> => {
  try {
    return toVideo(await apiJson<ApiVideo>(`/videos/${id}`));
  } catch {
    return null;
  }
});

export function toVideo(video: ApiVideo): Video {
  const durationSeconds = Math.round(video.durationMs / 1000);
  return {
    id: video.id,
    slug: video.slug,
    title: video.title,
    code: video.slug.slice(0, 6).toUpperCase(),
    durationLabel: formatDuration(durationSeconds),
    durationSeconds,
    views: video.viewCount,
    createdAtLabel: formatCreatedAt(video.createdAt),
    privacy: video.visibility,
    summary: video.summary ?? video.description ?? "",
    thumbnailUrl: video.thumbnailUrl,
    playbackUrl: video.playbackUrl,
    status: video.status,
    sizeBytes: video.sizeBytes,
    mimeType: video.mimeType,
    allowDownload: video.allowDownload,
    uniqueViews: video.uniqueViewCount,
    transcriptStatus: video.transcriptStatus,
    transcriptError: video.transcriptError,
    aiTitleSuggested: video.aiTitleSuggested,
    hasAudio: video.hasAudio,
  };
}

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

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
