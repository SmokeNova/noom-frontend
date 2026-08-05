import type { ApiChapter, ApiTranscriptSegment } from "@/lib/api/client";
import type { Chapter, TranscriptLine } from "@/lib/types";

/**
 * The last hop of the AI model into the UI.
 *
 * Pure, and tested, for the same reason `api/watch-result.ts` is: this is a
 * branch table mapping machine codes onto sentences a user reads, and getting
 * one wrong is invisible until somebody hits that exact failure. A browser pass
 * would never cover all of them; a table does, cheaply.
 */

/**
 * Every `transcript_error` code the API stores, turned into a sentence that
 * says what happened **and** whether trying again is worth it.
 *
 * The distinction matters more than the wording. `no_speech` and `no_audio` are
 * permanent for this recording — retrying spends a request against a daily
 * quota to be told the same thing — while `provider_error` and `timed_out` are
 * ordinary transient failures.
 */
export function transcriptErrorMessage(code: string | null | undefined): string {
  switch (code) {
    case "no_audio":
      return "This recording has no audio, so there's nothing to transcribe.";
    case "no_speech":
      return "We couldn't hear any speech in this recording.";
    case "too_large":
      return "This recording's audio is too long to transcribe.";
    case "unusable_output":
      return "The transcript came back unreadable. Try again.";
    case "timed_out":
      return "That took too long and was stopped. Try again.";
    case "ai_disabled":
      return "Transcripts aren't available on this deployment.";
    case "ai_busy":
      return "Too many transcripts are being made right now. Try again in a moment.";
    case "transcript_quota_exceeded":
      return "You've used all the transcripts on this account.";
    case "provider_error":
    default:
      return "Something went wrong making the transcript. Try again.";
  }
}

/**
 * Whether the same recording could plausibly succeed on a second attempt.
 *
 * `transcript_quota_exceeded` joins the permanent list even though nothing is
 * wrong with the recording: the allowance does not refill, so a retry button
 * would be a button that cannot work today or ever.
 */
export function isRetryable(code: string | null | undefined): boolean {
  return (
    code !== "no_audio" &&
    code !== "no_speech" &&
    code !== "too_large" &&
    code !== "transcript_quota_exceeded"
  );
}

/**
 * `{ start, end, text }` → `{ t, text }`.
 *
 * The panel components were built against `t` seconds and a click that seeks to
 * it, and none of them care that a segment also knows when it ends. Adapting
 * here keeps the seam in one place, exactly as `toVideo` does for the library.
 */
export function toTranscriptLines(segments: ApiTranscriptSegment[]): TranscriptLine[] {
  return segments.map((segment) => ({ t: segment.start, text: segment.text }));
}

export function toChapters(chapters: ApiChapter[]): Chapter[] {
  return chapters.map((chapter) => ({ t: chapter.start, title: chapter.title }));
}
