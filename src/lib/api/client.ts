"use client";

import { reportError } from "@/lib/observability/report-error";
import { sanitizeOperationPath } from "@/lib/observability/sentry-privacy";

export interface ApiVideo {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  status: "draft" | "uploading" | "processing" | "ready" | "failed" | "deleted";
  visibility: "private" | "link";
  durationMs: number;
  sizeBytes: number;
  mimeType: string;
  width: number | null;
  height: number | null;
  recordingMode: string | null;
  hasAudio: boolean;
  thumbnailUrl: string | null;
  playbackUrl: string | null;
  allowDownload: boolean;
  viewCount: number;
  uniqueViewCount: number;
  transcriptStatus: "none" | "generating" | "ready" | "failed";
  transcriptError: string | null;
  summary: string | null;
  aiTitleSuggested: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiTranscriptSegment {
  start: number;
  end: number;
  text: string;
  speaker?: string;
}

export interface ApiChapter {
  start: number;
  title: string;
}

export interface ApiTranscript {
  videoId: string;
  status: "none" | "generating" | "ready" | "failed";
  error: string | null;
  transcript: {
    language: string | null;
    text: string;
    segments: ApiTranscriptSegment[];
    chapters: ApiChapter[];
    createdAt: string;
  } | null;
}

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
  owner: { name: string; initials: string; avatarUrl: string | null };
  viewCount: number;
  hasTranscript: boolean;
  summary: string | null;
  allowDownload: boolean;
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
  visibility?: "private" | "link";
  allowDownload?: boolean;
}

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
   * Signed into the URL. The uploaded slice must be exactly this many bytes or
   * B2 rejects it with 403; `multipart.ts` verifies the boundary before PUT.
   */
  contentLength: number;
}

export interface CompletedPart {
  partNumber: number;
  etag: string;
}

export interface ApiErrorDetail {
  path: string;
  code: string;
  message: string;
}

/**
 * An API error with the stable machine code the server sends. UI decisions must
 * branch on `code`, never human copy in `message`, so wording can change without
 * changing behavior and distinct remedies remain distinct.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: ApiErrorDetail[] = [],
    readonly requestId?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }

  get isStorageBlocked(): boolean {
    return this.code === "storage_full" || this.code === "storage_paused";
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  reportFailures = true,
): Promise<T> {
  const route = sanitizeOperationPath(path);
  const method = init.method ?? "GET";
  let response: Response;

  try {
    response = await fetch(`/api${path}`, {
      ...init,
      headers: {
        ...(init.body ? { "content-type": "application/json" } : {}),
        ...init.headers,
      },
      // The session cookie is first-party and host-only. Spell this out rather
      // than relying on a fetch default changing underneath the auth boundary.
      credentials: "same-origin",
    });
  } catch (error) {
    if (reportFailures) {
      reportError(error, {
        feature: "api_client",
        operation: "network_request",
        route,
      });
    }
    throw error;
  }

  if (response.status === 204) return undefined as T;
  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    if (response.ok && reportFailures) {
      reportError(error, {
        feature: "api_client",
        operation: "parse_response",
        status: response.status,
        route,
      });
    }
    body = null;
  }

  if (!response.ok) {
    const error = (body ?? {}) as {
      error?: string;
      message?: string;
      details?: ApiErrorDetail[];
      requestId?: string;
    };
    const apiError = new ApiError(
      response.status,
      error.error ?? "unknown_error",
      error.message ?? `Request to ${path} failed with ${response.status}`,
      Array.isArray(error.details) ? error.details : [],
      error.requestId ?? response.headers.get("x-request-id") ?? undefined,
    );
    if (reportFailures) {
      reportError(apiError, {
        feature: "api_client",
        operation: "http_request",
        status: apiError.status,
        code: apiError.code,
        requestId: apiError.requestId,
        route,
      });
    }
    throw apiError;
  }

  if (body === null) {
    const error = new ApiError(
      502,
      "invalid_response",
      `The ${method} request returned an invalid response.`,
    );
    if (reportFailures) {
      reportError(error, {
        feature: "api_client",
        operation: "invalid_response",
        status: error.status,
        code: error.code,
        route,
      });
    }
    throw error;
  }
  return body as T;
}

/**
 * Browser-originated video operations only. Library reads stay in Server
 * Components, while deletion stays in a Server Action so it can revalidate the
 * pages and quota UI it changes instead of creating a second mutation path.
 */
export const videosApi = {
  get(videoId: string) {
    return request<ApiVideo>(`/videos/${videoId}`);
  },
  create(input: CreateVideoInput) {
    return request<ApiVideo>("/videos", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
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

export const transcriptsApi = {
  get(videoId: string) {
    return request<ApiTranscript>(`/videos/${videoId}/transcript`);
  },
  create(videoId: string, audio: Blob) {
    return request<ApiTranscript>(`/videos/${videoId}/transcript`, {
      method: "POST",
      body: audio,
      headers: { "content-type": audio.type || "audio/ogg" },
    });
  },
  applyTitle(videoId: string, acceptTitle: boolean) {
    return request<{ title: string }>(`/videos/${videoId}/ai-metadata`, {
      method: "POST",
      body: JSON.stringify({ acceptTitle }),
    });
  },
};

export const watchTranscriptApi = {
  get(slug: string) {
    return request<ApiTranscript>(`/watch/${slug}/transcript`);
  },
};

export interface ApiMe {
  user: {
    id: string;
    email: string;
    name: string;
    image: string | null;
    emailVerified: boolean;
  };
  profile: {
    displayName: string | null;
    avatarUrl: string | null;
    defaultVisibility: "private" | "link";
    transcriptsEnabled: boolean;
  };
  onboarding: { completed: boolean; completedAt: string | null };
  usage: {
    videoCount: number;
    maxVideos: number;
    maxVideoDurationSec: number;
    storageBytes: number;
    transcriptCount: number;
    maxTranscripts: number;
  };
  uploadsEnabled: boolean;
  aiEnabled: boolean;
}

export const meApi = {
  get() {
    return request<ApiMe>("/me");
  },
  updatePreferences(input: {
    transcriptsEnabled?: boolean;
    defaultVisibility?: "private" | "link";
  }) {
    return request<ApiMe>("/me/preferences", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  updateProfile(input: { displayName: string }) {
    return request<ApiMe>("/me/profile", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  avatarUploadUrl(input: { contentType: string; sizeBytes: number }) {
    return request<{
      key: string;
      url: string;
      expiresInSec: number;
      maxBytes: number;
    }>("/me/avatar/upload-url", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  commitAvatar(key: string) {
    return request<ApiMe>("/me/avatar", {
      method: "PUT",
      body: JSON.stringify({ key }),
    });
  },
  removeAvatar() {
    return request<ApiMe>("/me/avatar", { method: "DELETE" });
  },
};

export const watchApi = {
  download(slug: string) {
    return request<{ url: string; expiresInSec: number }>(
      `/watch/${slug}/download`,
    );
  },
};

export const viewsApi = {
  start(slug: string) {
    return request<{ viewSessionId: string | null }>(`/watch/${slug}/views`, {
      method: "POST",
    });
  },
  heartbeat(
    viewSessionId: string,
    body: { positionMs: number; watchedMs: number; completed: boolean },
  ) {
    return request<void>(
      `/views/${viewSessionId}/heartbeat`,
      {
        method: "POST",
        body: JSON.stringify(body),
      },
      false,
    );
  },
};

export const uploadApi = {
  init(videoId: string) {
    return request<UploadInit>(`/videos/${videoId}/upload/init`, {
      method: "POST",
    });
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
    return request<{ url: string }>(`/videos/${videoId}/thumbnail-url`, {
      method: "POST",
    });
  },
};
