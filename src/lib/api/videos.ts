import "server-only";
import { cache } from "react";
import { apiJson } from "@/lib/api/server";
import type { ApiFolder, ApiFolderTree, ApiVideo, ApiVideoPage } from "@/lib/api/client";
import type { Folder, Video, VideoPrivacy } from "@/lib/types";

/**
 * Reading the signed-in user's library from the server.
 *
 * `cache()` memoizes per render **keyed on the arguments**, which is what lets
 * the `(app)` layout compute sidebar counts from the whole library while the
 * page below asks for a filtered, sorted slice — two calls, each made once,
 * however many components ask.
 *
 * **Filtering moved to the server in Phase 6**, and the reason is `?q=`. Search
 * now reaches spoken words as well as titles (§12.5), and a transcript is not
 * something the browser has: the API answers it with a `tsvector` match the
 * database already has an index for. Sorting followed for the same reason —
 * "most viewed" over a filtered set has to agree with the cursor that pages it.
 */
const PAGE_LIMIT = 50;

export interface LibraryQuery {
  filter?: "all" | "link" | "emails" | "private";
  q?: string;
  sort?: VideoSort;
  /** A folder id, `"root"` for unfiled, or omitted for every folder. */
  folderId?: string;
  hasTranscript?: boolean;
}

export type VideoSort = "newest" | "oldest" | "most-viewed" | "longest";

export const getMyVideos = cache(async (query: LibraryQuery = {}): Promise<Video[]> => {
  const params = new URLSearchParams({ limit: String(PAGE_LIMIT) });

  // `emails` is this app's word for the API's `restricted` — see `toPrivacy`.
  if (query.filter && query.filter !== "all") {
    params.set("filter", query.filter === "emails" ? "restricted" : query.filter);
  }
  if (query.q) params.set("q", query.q);
  if (query.sort && query.sort !== "newest") params.set("sort", query.sort);
  if (query.folderId) params.set("folderId", query.folderId);
  if (query.hasTranscript !== undefined) params.set("hasTranscript", String(query.hasTranscript));

  const page = await apiJson<ApiVideoPage>(`/videos?${params.toString()}`);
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
 * The folder tree, for the sidebar.
 *
 * Answers an empty tree rather than throwing if the call fails. A sidebar is
 * chrome: the library behind it still works without folders, and taking the
 * whole app down because one panel could not load would be the wrong trade.
 */
export const getMyFolders = cache(
  async (): Promise<{ folders: Folder[]; maxFolders: number }> => {
    try {
      const tree = await apiJson<ApiFolderTree>("/folders");
      return { folders: tree.folders.map(toFolder), maxFolders: tree.maxFolders };
    } catch {
      return { folders: [], maxFolders: 0 };
    }
  },
);

export function toFolder(folder: ApiFolder): Folder {
  return {
    id: folder.id,
    name: folder.name,
    parentId: folder.parentId,
    depth: folder.depth,
    videoCount: folder.videoCount,
    children: folder.children.map(toFolder),
  };
}

/**
 * Re-exported rather than defined here: it is a pure tree walk, and Client
 * Components need it too — see `lib/folders.ts`, which this file's
 * `server-only` import would otherwise keep them out of.
 */
export { flattenFolders } from "@/lib/folders";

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
    /**
     * The AI summary wins over the owner's description when there is one. Both
     * are prose about the recording and both render in the same paragraph; a
     * generated summary is the more recent statement about the contents.
     */
    summary: video.summary ?? video.description ?? "",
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
    transcriptStatus: video.transcriptStatus,
    transcriptError: video.transcriptError,
    aiTitleSuggested: video.aiTitleSuggested,
    hasAudio: video.hasAudio,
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
