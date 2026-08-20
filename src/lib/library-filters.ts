import type { Video, VideoPrivacy } from "./types";

export type LibraryFilter = "all" | "link" | "private";

export const FILTER_OPTIONS: { id: LibraryFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "link", label: "Shared" },
  { id: "private", label: "Private" },
];

export function isLibraryFilter(value: string | undefined): value is LibraryFilter {
  return value === "all" || value === "link" || value === "private";
}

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

export function countByPrivacy(videos: Video[]): Record<LibraryFilter, number> {
  return {
    all: videos.length,
    link: videos.filter((video) => video.privacy === "link").length,
    private: videos.filter((video) => video.privacy === "private").length,
  };
}

export const PRIVACY_LABEL: Record<VideoPrivacy, string> = {
  link: "Shared",
  private: "Private",
};
