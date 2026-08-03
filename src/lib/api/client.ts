"use client";

/**
 * The browser's client for the NestJS API.
 *
 * It only ever knows the **relative** path `/api/...`. The upstream host is a
 * server-side secret held by `src/app/api/[...path]/route.ts`, and keeping it
 * that way is what makes the session cookie first-party (§2.4.2) and what makes
 * moving the API a one-line change rather than a find-and-replace.
 *
 * The server-side twin is `lib/api/server.ts`, which talks to the upstream
 * directly because code already running on the server has no origin constraint
 * to satisfy.
 */

/** Mirrors `VideoResponse` in the API's `videos/video.response.ts`. */
export interface ApiVideo {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  status: "draft" | "uploading" | "processing" | "ready" | "failed" | "deleted";
  visibility: "private" | "link" | "restricted";
  durationMs: number;
  sizeBytes: number;
  mimeType: string;
  width: number | null;
  height: number | null;
  recordingMode: string | null;
  hasAudio: boolean;
  thumbnailUrl: string | null;
  /** Signed by `GET /videos/:id` only, and only for a `ready` video. */
  playbackUrl: string | null;
  viewCount: number;
  commentCount: number;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
}

/** The `GET /videos` envelope. Read on the server; see `lib/api/videos.ts`. */
export interface ApiVideoPage {
  videos: ApiVideo[];
  nextCursor: string | null;
}

export interface CreateVideoInput {
  title: string;
  durationMs: number;
  sizeBytes: number;
  mimeType: string;
  width?: number;
  height?: number;
  recordingMode?: "screen" | "window" | "tab";
  hasAudio?: boolean;
}

export interface UploadInit {
  partSize: number;
  partCount: number;
  partUrlTtlSec: number;
}

export interface PartUrl {
  partNumber: number;
  url: string;
  /**
   * Signed into the URL. The slice sent to it must be exactly this many bytes
   * or the bucket answers 403 — see the note in `multipart.ts`.
   */
  contentLength: number;
}

export interface CompletedPart {
  partNumber: number;
  etag: string;
}

/**
 * An API error with the machine-readable code the server sends.
 *
 * The `code` is what the UI branches on, never the message: `storage_full` and
 * `storage_paused` mean genuinely different things to a user (§16), and
 * `quota_videos_exceeded` has a different remedy from either.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** True for the two codes that mean "not you, and not now". */
  get isStorageBlocked(): boolean {
    return this.code === "storage_full" || this.code === "storage_paused";
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: {
      ...(init.body ? { "content-type": "application/json" } : {}),
      ...init.headers,
    },
    // The session cookie is same-origin and first-party; this is belt and braces
    // for the default changing under us.
    credentials: "same-origin",
  });

  if (response.status === 204) return undefined as T;

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const error = (body ?? {}) as { error?: string; message?: string };
    throw new ApiError(
      response.status,
      error.error ?? "unknown_error",
      error.message ?? `Request to ${path} failed with ${response.status}`,
    );
  }

  return body as T;
}

/**
 * Only what the browser genuinely originates. Reading the library and deleting
 * from it both happen on the server — the first because the page is rendered
 * there anyway, the second because it has to `revalidatePath` the layout the
 * quota meter lives in. Mirroring them here would leave two ways to do one
 * thing, and the client copy would be the one that quietly skips revalidation.
 */
export const videosApi = {
  create(input: CreateVideoInput) {
    return request<ApiVideo>("/videos", { method: "POST", body: JSON.stringify(input) });
  },
};

export const uploadApi = {
  init(videoId: string) {
    return request<UploadInit>(`/videos/${videoId}/upload/init`, { method: "POST" });
  },

  partUrls(videoId: string, partNumbers: number[]) {
    return request<PartUrl[]>(`/videos/${videoId}/upload/part-urls`, {
      method: "POST",
      body: JSON.stringify({ partNumbers }),
    });
  },

  complete(videoId: string, parts: CompletedPart[], hasThumbnail: boolean) {
    return request<ApiVideo>(`/videos/${videoId}/upload/complete`, {
      method: "POST",
      body: JSON.stringify({ parts, hasThumbnail }),
    });
  },

  abort(videoId: string) {
    return request<void>(`/videos/${videoId}/upload/abort`, { method: "POST" });
  },

  thumbnailUrl(videoId: string) {
    return request<{ url: string }>(`/videos/${videoId}/thumbnail-url`, { method: "POST" });
  },
};
