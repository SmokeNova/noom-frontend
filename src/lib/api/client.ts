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

/** The six reactions the API accepts. Mirrors `COMMENT_REACTIONS` (§10.3). */
export const REACTIONS = ["👍", "❤️", "😂", "🎉", "🤔", "👀"] as const;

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
  allowComments: boolean;
  allowDownload: boolean;
  expiresAt: string | null;
  /** One bit. The hash never leaves the API, and neither does the password. */
  hasPassword: boolean;
  viewCount: number;
  uniqueViewCount: number;
  commentCount: number;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Mirrors `WatchResponse` — what a **viewer** gets, which is strictly less than
 * `ApiVideo`. No status, no size, no expiry, no password bit: each is a small
 * fact about the owner's library that someone holding a link has no business
 * assembling.
 */
export interface ApiWatchVideo {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  durationMs: number;
  mimeType: string;
  width: number | null;
  height: number | null;
  createdAt: string;
  thumbnailUrl: string | null;
  playbackUrl: string | null;
  owner: { name: string; initials: string };
  viewCount: number;
  commentCount: number;
  allowDownload: boolean;
  allowComments: boolean;
  /** `allowComments` **and** you are someone who may post. Already combined. */
  canComment: boolean;
  role: "owner" | "commenter" | "viewer";
}

export interface ApiCommentReaction {
  emoji: string;
  count: number;
  mine: boolean;
}

export interface ApiComment {
  id: string;
  parentId: string | null;
  body: string;
  timestampMs: number | null;
  author: { id: string; name: string; initials: string };
  createdAt: string;
  editedAt: string | null;
  reactions: ApiCommentReaction[];
  canEdit: boolean;
  canDelete: boolean;
  replies: ApiComment[];
}

export interface ApiAccessGrant {
  id: string;
  email: string;
  role: "viewer" | "commenter";
  /** `invited` → link not opened; `has_access` → claimed; `viewed` → watched. */
  state: "invited" | "has_access" | "viewed";
  /** Relative — the origin is this app's, and only the browser knows it. */
  invitePath: string;
  createdAt: string;
  claimedAt: string | null;
}

export interface ApiAnalytics {
  viewCount: number;
  uniqueViewCount: number;
  averageWatchThrough: number | null;
  completionRate: number | null;
  namedViewers: {
    userId: string;
    name: string;
    initials: string;
    watchedMs: number;
    maxPositionMs: number;
    completed: boolean;
    lastSeenAt: string;
  }[];
  anonymousViewers: number;
  retention: number[];
}

export interface UpdateVideoInput {
  title?: string;
  description?: string | null;
  visibility?: "private" | "link" | "restricted";
  allowComments?: boolean;
  allowDownload?: boolean;
  expiresAt?: string | null;
  /** A string sets it, `null` clears it — both revoke every existing cookie. */
  password?: string | null;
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

  /**
   * Title, description and the whole sharing model. From the browser rather than
   * a Server Action because the share sheet is a dialog that stays open while
   * you change three settings — a revalidation per toggle would blank the page
   * underneath it. The caller refreshes once, when the sheet closes.
   */
  update(videoId: string, input: UpdateVideoInput) {
    return request<ApiVideo>(`/videos/${videoId}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },

  analytics(videoId: string) {
    return request<ApiAnalytics>(`/videos/${videoId}/analytics`);
  },
};

/** Access grants — §9.3's invite tokens, minted and revoked by the owner. */
export const accessApi = {
  list(videoId: string) {
    return request<ApiAccessGrant[]>(`/videos/${videoId}/access`);
  },

  invite(videoId: string, email: string, role: "viewer" | "commenter" = "commenter") {
    return request<ApiAccessGrant>(`/videos/${videoId}/access`, {
      method: "POST",
      body: JSON.stringify({ email, role }),
    });
  },

  revoke(videoId: string, grantId: string) {
    return request<void>(`/videos/${videoId}/access/${grantId}`, { method: "DELETE" });
  },
};

/** The viewer-facing surface, addressed by slug. */
export const watchApi = {
  /** Trades a password for a 24-hour httpOnly cookie the server then reads. */
  submitPassword(slug: string, password: string) {
    return request<{ ok: true }>(`/watch/${slug}/password`, {
      method: "POST",
      body: JSON.stringify({ password }),
    });
  },

  /** Binds an invite token to the signed-in account, once and permanently. */
  claimInvite(slug: string, token: string) {
    return request<{ claimed: boolean }>(`/watch/${slug}/invite`, {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  },
};

export const commentsApi = {
  list(slug: string) {
    return request<ApiComment[]>(`/watch/${slug}/comments`);
  },

  create(slug: string, input: { body: string; timestampMs?: number | null; parentId?: string }) {
    return request<ApiComment>(`/watch/${slug}/comments`, {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  update(slug: string, commentId: string, body: string) {
    return request<ApiComment>(`/watch/${slug}/comments/${commentId}`, {
      method: "PATCH",
      body: JSON.stringify({ body }),
    });
  },

  remove(slug: string, commentId: string) {
    return request<void>(`/watch/${slug}/comments/${commentId}`, { method: "DELETE" });
  },

  /**
   * The emoji is a path segment and must be encoded — an unencoded one survives
   * most of the time and then meets a proxy that normalises it, which is the
   * kind of bug that only shows up in production.
   */
  react(slug: string, commentId: string, emoji: string, on: boolean) {
    return request<ApiCommentReaction[]>(
      `/watch/${slug}/comments/${commentId}/reactions/${encodeURIComponent(emoji)}`,
      { method: on ? "PUT" : "DELETE" },
    );
  },
};

export const viewsApi = {
  /** Answers `{ viewSessionId: null }` for the owner — nothing to report. */
  start(slug: string) {
    return request<{ viewSessionId: string | null }>(`/watch/${slug}/views`, { method: "POST" });
  },

  heartbeat(viewSessionId: string, body: { positionMs: number; watchedMs: number; completed: boolean }) {
    return request<void>(`/views/${viewSessionId}/heartbeat`, {
      method: "POST",
      body: JSON.stringify(body),
    });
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
