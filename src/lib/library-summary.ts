import type { Me } from "@/lib/auth/dal";

/** Server-owned limits needed by the persistent header and recording launcher. */
export interface LibrarySummary {
  quota: {
    videoCount: number;
    maxVideos: number;
    maxVideoDurationSec: number;
    transcriptCount: number;
    maxTranscripts: number;
  };
  uploadsEnabled: boolean;
}

export function toLibrarySummary(me: Me): LibrarySummary {
  return { quota: me.usage, uploadsEnabled: me.uploadsEnabled };
}

/**
 * Checked before media capture begins. The API enforces the same limits, but
 * discovering a full quota after recording a take would be needlessly cruel.
 */
export function recordingBlockedReason(
  summary: LibrarySummary | null,
  hasActiveRecording = false,
): string | null {
  if (hasActiveRecording) return "A recording is already in progress.";
  if (!summary) return null;
  if (!summary.uploadsEnabled) {
    return "Storage is full — new recordings are paused. Playback and sharing still work.";
  }
  if (summary.quota.videoCount >= summary.quota.maxVideos) {
    return `You've used all ${summary.quota.maxVideos} recording slots. Delete one to record another.`;
  }
  return null;
}
