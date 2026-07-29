import type { Video, VideoPrivacy } from "./types";

export type LibraryFilter = "all" | "link" | "emails" | "private";

export const FILTER_OPTIONS: { id: LibraryFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "link", label: "Shared with link" },
  { id: "emails", label: "Restricted" },
  { id: "private", label: "Private" },
];

export function isLibraryFilter(value: string | undefined): value is LibraryFilter {
  return value === "all" || value === "link" || value === "emails" || value === "private";
}

export function filterVideos(
  videos: Video[],
  opts: { folderId?: string; filter?: LibraryFilter; query?: string }
): Video[] {
  let list = videos;
  if (opts.folderId) {
    list = list.filter((v) => v.folderId === opts.folderId);
  }
  if (opts.filter && opts.filter !== "all") {
    list = list.filter((v) => v.privacy === (opts.filter as VideoPrivacy));
  }
  if (opts.query) {
    const q = opts.query.toLowerCase();
    list = list.filter((v) => v.title.toLowerCase().includes(q));
  }
  return list;
}

export const PRIVACY_LABEL: Record<VideoPrivacy, string> = {
  link: "Link",
  emails: "Emails",
  private: "Private",
};
