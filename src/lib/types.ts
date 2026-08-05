export type VideoPrivacy = "private" | "link" | "emails";

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  /** 1 for a top-level folder. Compared against `MAX_FOLDER_DEPTH`. */
  depth: number;
  /** Videos filed directly here, not in its children. */
  videoCount: number;
  children: Folder[];
}

export type TranscriptStatus = "none" | "generating" | "ready" | "failed";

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
  /** `""` is the library's top level — see `toVideo`. */
  folderId: string;
  /**
   * The AI summary once there is a transcript, or the owner's description.
   * Both are prose about the recording and both render in the same place.
   */
  summary: string;

  /** The AI block (§12), present on any owner-scoped read. */
  transcriptStatus?: TranscriptStatus;
  transcriptError?: string | null;
  /** Suggested by the model, until the owner accepts or dismisses it. */
  aiTitleSuggested?: string | null;
  /**
   * Whether the recording captured any audio. A transcript of a silent screen
   * capture is not a thing that can exist, so the button says so instead of
   * spending a request to find out.
   */
  hasAudio?: boolean;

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
