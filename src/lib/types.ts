export type VideoPrivacy = "private" | "link";
export type TranscriptStatus = "none" | "generating" | "ready" | "failed";
export type VideoStatus = "draft" | "uploading" | "processing" | "ready" | "failed" | "deleted";

/** The view model shared by the library cards and owner video page. */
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
  summary: string;
  transcriptStatus?: TranscriptStatus;
  transcriptError?: string | null;
  aiTitleSuggested?: string | null;
  hasAudio?: boolean;
  thumbnailUrl?: string | null;
  playbackUrl?: string | null;
  status?: VideoStatus;
  sizeBytes?: number;
  mimeType?: string;
  allowDownload?: boolean;
  uniqueViews?: number;
}

export interface TranscriptLine {
  t: number;
  text: string;
}

export interface Chapter {
  t: number;
  title: string;
}
