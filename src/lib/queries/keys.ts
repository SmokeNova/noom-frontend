/**
 * Stable React Query keys for data that can change without changing the URL.
 *
 * Keeping these here means mutations invalidate a named resource rather than
 * reaching into whichever component happens to render it.
 */
export const queryKeys = {
  me: ["me"] as const,
  video: (videoId: string) => ["video", videoId] as const,
  transcript: (videoId: string) => ["transcript", videoId] as const,
  watchTranscript: (slug: string) => ["watch-transcript", slug] as const,
  analytics: (videoId: string) => ["analytics", videoId] as const,
};
