import { countByPrivacy } from "@/lib/library-filters";
import type { Me } from "@/lib/auth/dal";
import type { Folder, Video } from "@/lib/types";

/**
 * Everything the sidebar needs to know about the library, resolved on the server
 * and handed down as one plain object.
 *
 * A DTO rather than a fetch inside the shell: `SidebarContent` is a Client
 * Component, so asking it to fetch this would mean an authenticated round trip
 * from the browser to render numbers the server already had.
 */
export interface LibrarySummary {
  counts: { all: number; link: number; emails: number; private: number };
  quota: {
    videoCount: number;
    maxVideos: number;
    maxVideoDurationSec: number;
    storageBytes: number;
    transcriptCount: number;
    maxTranscripts: number;
  };
  /**
   * The global kill switch (§2.6.4 step 6). When false the record button is
   * disabled **before** capture — the whole point is not to let someone spend
   * five minutes recording something that cannot be saved.
   */
  uploadsEnabled: boolean;
  /** The user's folder tree, and the ceiling the "New folder" button respects. */
  folders: Folder[];
  maxFolders: number;
  /** How many videos are filed nowhere — the sidebar's "Unfiled" row. */
  unfiledCount: number;
}

export function toLibrarySummary(
  me: Me,
  videos: Video[],
  folders: { folders: Folder[]; maxFolders: number } = { folders: [], maxFolders: 0 },
): LibrarySummary {
  return {
    counts: countByPrivacy(videos),
    quota: me.usage,
    uploadsEnabled: me.uploadsEnabled,
    folders: folders.folders,
    maxFolders: folders.maxFolders,
    unfiledCount: videos.filter((v) => !v.folderId).length,
  };
}

/** Every folder in the tree, so a count can be compared against the quota. */
export function countFolders(folders: Folder[]): number {
  return folders.reduce((total, folder) => total + 1 + countFolders(folder.children), 0);
}

/**
 * Whether this user may start another recording, and why not if they may not.
 *
 * Checked before `getDisplayMedia` is ever called. The server enforces both of
 * these again at `POST /videos` and `upload/init` — client-side checks are UX,
 * server-side checks are the control — but discovering a full quota *after* a
 * five-minute take is a genuinely bad experience, and this is the cheap fix.
 *
 * There is no storage-bytes branch here any more. The allowance is slots and
 * minutes; a user who has a slot free can always record into it.
 */
export function recordingBlockedReason(summary: LibrarySummary | null): string | null {
  if (!summary) return null;

  if (!summary.uploadsEnabled) {
    return "Storage is full — new recordings are paused. Playback and sharing still work.";
  }
  if (summary.quota.videoCount >= summary.quota.maxVideos) {
    return `You've used all ${summary.quota.maxVideos} of your videos. Delete one to record another.`;
  }
  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(value >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}
