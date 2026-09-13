import type { ApiVideo } from "@/lib/api/client";
import type { Video } from "@/lib/types";

/** Maps the API recording into the compact view model shared by server and client. */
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
