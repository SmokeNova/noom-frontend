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

/**
 * The four orderings the library offers (§13.2). Mirrors `VIDEO_SORTS` in the
 * API's `videos/dto/list-videos.dto.ts` — the *server* does the sorting, because
 * an ordering the client applied to a page the server chose would disagree with
 * itself the moment there is a second page.
 */
export const SORT_OPTIONS = [
  { id: "newest", label: "Newest first" },
  { id: "oldest", label: "Oldest first" },
  { id: "most-viewed", label: "Most viewed" },
  { id: "longest", label: "Longest" },
] as const;

export type LibrarySort = (typeof SORT_OPTIONS)[number]["id"];

export function isLibrarySort(value: string | undefined): value is LibrarySort {
  return SORT_OPTIONS.some((option) => option.id === value);
}

/**
 * The sidebar's counts, which are the one thing still computed here.
 *
 * Filtering, searching and sorting all moved to the API in Phase 6 — `?q=` has
 * to reach transcripts, which the browser does not have. What is left is
 * counting a list the layout already holds, and a second request to count four
 * numbers would be a round trip to save an array scan.
 */
export function countByPrivacy(videos: Video[]): Record<LibraryFilter, number> {
  return {
    all: videos.length,
    link: videos.filter((v) => v.privacy === "link").length,
    emails: videos.filter((v) => v.privacy === "emails").length,
    private: videos.filter((v) => v.privacy === "private").length,
  };
}

export const PRIVACY_LABEL: Record<VideoPrivacy, string> = {
  link: "Link",
  emails: "Emails",
  private: "Private",
};
