export type VideoPrivacy = "private" | "link" | "emails";

export interface Folder {
  id: string;
  name: string;
}

export type VideoStatus =
  | "draft"
  | "uploading"
  | "processing"
  | "ready"
  | "failed"
  | "deleted";

export interface Video {
  id: string;
  slug: string;
  title: string;
  code: string;
  durationLabel: string;
  durationSeconds: number;
  views: number;
  createdAtLabel: string;
  privacy: VideoPrivacy;
  folderId: string;
  summary: string;

  /**
   * Presigned GET for the poster frame, or null while one is missing — a
   * recording whose upload failed before the poster, or one uploaded from a
   * browser that could not decode a frame. The thumbnail component falls back
   * to the placeholder treatment, so null is a supported state rather than a
   * broken image.
   */
  thumbnailUrl?: string | null;
  /**
   * Presigned GET for the recording itself. Null across the library — it is
   * signed only by the single-video read, where playback is about to happen —
   * and null for anything not `ready`, which has no assembled object behind it.
   */
  playbackUrl?: string | null;
  /** Only `ready` videos can be played. The library badges the rest. */
  status?: VideoStatus;
  sizeBytes?: number;
  mimeType?: string;

  /**
   * The sharing settings, present only on an owner-scoped read. A viewer gets
   * `ApiWatchVideo` instead, which carries none of them — see `watch.ts`.
   */
  allowComments?: boolean;
  allowDownload?: boolean;
  expiresAt?: string | null;
  /** Whether a password is set. One bit; the hash never leaves the API. */
  hasPassword?: boolean;
  uniqueViews?: number;
  commentCount?: number;
}

export interface TranscriptLine {
  t: number;
  text: string;
}

export interface Chapter {
  t: number;
  title: string;
}

export interface Comment {
  id: string;
  initials: string;
  name: string;
  atSeconds: number;
  body: string;
}
