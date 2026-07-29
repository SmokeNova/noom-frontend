export type VideoPrivacy = "private" | "link" | "emails";

export interface Folder {
  id: string;
  name: string;
}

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
  hasCamera: boolean;
  summary: string;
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

export interface CurrentUser {
  name: string;
  email: string;
  initials: string;
  role: string;
}
