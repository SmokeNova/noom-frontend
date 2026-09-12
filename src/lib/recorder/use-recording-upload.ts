"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  finalizeRecording,
  type FinalizedRecording,
} from "@/lib/media/finalize";
import { persistFinalized, removeSession } from "@/lib/recorder/opfs";
import { useRecorderStore } from "@/lib/stores/recorder-store";
import {
  uploadErrorMessage,
  uploadRecording,
  UploadCancelledError,
  type UploadPhase,
} from "@/lib/uploader/multipart";
import { revalidateLibraryAction } from "@/app/(app)/library/actions";
import { extractAudio } from "@/lib/media/extract-audio";
import { transcriptsApi, type ApiVideo } from "@/lib/api/client";
import { useTranscriptPreference } from "@/components/recorder/transcript-preference";
import type { ProcessingStep } from "@/components/recorder/upload-progress";
import { reportError } from "@/lib/observability/report-error";
import { notify } from "@/lib/toast";

/**
 * The `/record/processing` state machine: finalize, then upload, then done.
 *
 * Finalizing runs **on mount, once, automatically**; uploading waits for the
 * user to press Save. That split is the point of the screen — the plan's
 * record-then-upload trade (§6.7) buys correct seeking at the cost of ~30 s of
 * latency, and spending that time remuxing while the user is still deciding on a
 * title makes most of it disappear.
 *
 * The recording is never lost by anything here. A failed remux falls back to the
 * raw capture; a failed upload leaves the finalized file in place with Download
 * and Try again both live.
 */

export type ProcessingPhase =
  "finalizing" | "ready" | "uploading" | "transcribing" | "uploaded" | "error";

/** Finalizing is fast but not instant; upload dominates. Weight the bar accordingly. */
const FINALIZE_WEIGHT = 0.15;

interface UseRecordingUploadResult {
  phase: ProcessingPhase;
  /**
   * Whether a transcript was requested for this recording. Purely informational
   * — the save is finished either way, see `requestTranscript`.
   */
  transcriptRequested: boolean;
  finalized: FinalizedRecording | null;
  /** Object URL for the local preview, revoked when the blob changes. */
  previewUrl: string | null;
  posterUrl: string | null;
  /** 0–1 across finalize + upload together. */
  progress: number;
  step: ProcessingStep;
  detail: string | null;
  error: string | null;
  uploaded: ApiVideo | null;
  save: () => void;
  cancel: () => void;
  retry: () => void;
}

export function useRecordingUpload(): UseRecordingUploadResult {
  const recordedBlob = useRecorderStore((s) => s.recordedBlob);
  const recordedMimeType = useRecorderStore((s) => s.recordedMimeType);
  const recordedDurationMs = useRecorderStore((s) => s.recordedDurationMs);

  const [phase, setPhase] = useState<ProcessingPhase>("finalizing");
  const [finalized, setFinalized] = useState<FinalizedRecording | null>(null);
  const [finalizeProgress, setFinalizeProgress] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadPhase, setUploadPhase] = useState<UploadPhase>("creating");
  const [error, setError] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState<ApiVideo | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [transcriptRequested, setTranscriptRequested] = useState(false);
  const [finalizeAttempt, setFinalizeAttempt] = useState(0);

  /** Server-resolved: the deployment has a provider **and** this user wants one. */
  const wantsTranscript = useTranscriptPreference();

  const abortRef = useRef<AbortController | null>(null);
  const finalizedForRef = useRef<Blob | null>(null);

  /**
   * Finalize, once per recording, on arrival.
   *
   * **No cleanup function, and the guard is keyed on the blob rather than on a
   * boolean.** The obvious shape — a `started` ref plus a `cancelled` flag set
   * on unmount — deadlocks under Strict Mode's mount → unmount → remount: the
   * first pass sets `started`, its cleanup sets `cancelled`, the remount is
   * turned away by the guard, and the only run in flight then refuses to commit
   * its own result. The screen sits at "Preparing… 0%" with Save disabled
   * forever, and it reproduces on any real remount too.
   *
   * So the work always commits. Committing to an unmounted component is a no-op
   * in React 19; never committing is a broken page.
   */
  useEffect(() => {
    if (!recordedBlob || finalizedForRef.current === recordedBlob) return;
    finalizedForRef.current = recordedBlob;

    void (async () => {
      const result = await finalizeRecording(
        recordedBlob,
        recordedMimeType ?? "video/webm",
        {
          fallbackDurationMs: recordedDurationMs,
          onProgress: (stage, value) => {
            // The poster pass is a rounding error next to the remux, so it just
            // fills the last sliver rather than getting a segment of its own.
            setFinalizeProgress(
              stage === "remuxing" ? value * 0.9 : 0.9 + value * 0.1,
            );
          },
        },
      );

      /**
       * Park the remuxed file back in OPFS and upload *that*. The remuxer hands
       * back one ArrayBuffer; slicing it for upload would hold the whole video
       * resident for the length of the upload on top of what the remux already
       * cost. A disk-backed `File` slices lazily.
       */
      const sessionId = useRecorderStore.getState().sessionId;
      // `persistFinalized` reports its own failure and returns null. The
      // in-memory result is still valid and uploadable in that case.
      const persisted = sessionId
        ? await persistFinalized(sessionId, result.data, result.mimeType)
        : null;

      setFinalized(persisted ? { ...result, data: persisted } : result);
      setFinalizeProgress(1);
      setPhase("ready");
    })().catch((error) => {
      finalizedForRef.current = null;
      reportError(error, {
        feature: "recorder",
        operation: "finalize_recording",
      });
      setError(
        "Couldn’t prepare this recording. Your original is still available; try again.",
      );
      setPhase("error");
    });
  }, [recordedBlob, recordedMimeType, recordedDurationMs, finalizeAttempt]);

  // ── Preview and poster object URLs ──────────────────────────────────────
  //
  // Created and revoked inside one effect on purpose. Splitting them across a
  // memo and a cleanup revokes the URL during Strict Mode's mount → unmount →
  // remount, leaving a black video and a dead download link.
  useEffect(() => {
    const blob = finalized?.data ?? recordedBlob;
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- see note above
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [finalized, recordedBlob]);

  useEffect(() => {
    const poster = finalized?.poster;
    if (!poster) return;
    const url = URL.createObjectURL(poster);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- see note above
    setPosterUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [finalized]);

  const runUpload = useCallback(async () => {
    const state = useRecorderStore.getState();
    if (!finalized) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setError(null);
    setUploadProgress(0);
    setPhase("uploading");

    try {
      const video = await uploadRecording({
        data: finalized.data,
        poster: finalized.poster,
        title: state.draftTitle.trim() || "Untitled recording",
        durationMs: finalized.durationMs,
        mimeType: finalized.mimeType,
        width: finalized.width ?? undefined,
        height: finalized.height ?? undefined,
        recordingMode: surfaceToRecordingMode(state.resolvedSource),
        hasAudio: state.mic || state.gotSystemAudio,
        /**
         * Sent with the create rather than PATCHed afterwards so the recording's
         * access rule is correct from its first persisted state. A failure to
         * apply that rule is therefore a failure to save, which this screen
         * already knows how to report.
         */
        signal: controller.signal,
        onProgress: (p) => {
          setUploadPhase(p.phase);
          setUploadProgress(p.progress);
        },
      });

      setUploaded(video);

      /**
       * The transcript, from the copy of the recording already in this tab.
       *
       * This is the moment it costs least. Generating one later means the
       * browser downloading its own recording back out of the bucket — ~95 MB
       * against a finite egress budget (§2.7) — whereas here the bytes are
       * already local, so extraction is the only work.
       */
      if (wantsTranscript && finalized.data.size > 0) {
        setPhase("transcribing");
        const requested = await requestTranscript(video.id, finalized.data);
        setTranscriptRequested(requested);
        if (!requested) {
          notify.warning("Recording saved without a transcript.", {
            description:
              "The video is ready. You can try generating its transcript from the recording page.",
            id: `transcript-not-requested-${video.id}`,
          });
        }
      }

      setPhase("uploaded");

      // The library and its quota meter are a layout segment away; nothing about
      // navigating there would invalidate what was cached before the recording.
      try {
        await revalidateLibraryAction();
      } catch (error) {
        reportError(error, {
          feature: "library",
          operation: "revalidate_after_upload",
          level: "warning",
        });
        notify.warning(
          "Recording saved; the library may take a moment to update.",
          {
            description:
              "Refresh the library if the new recording doesn’t appear right away.",
            id: `library-refresh-failed-${video.id}`,
          },
        );
      }

      // The recording is on the server now; its OPFS files are just a copy, and
      // leaving them would have the recovery scan offer back a take the user
      // already saved.
      if (state.sessionId) void removeSession(state.sessionId);
    } catch (err) {
      if (err instanceof UploadCancelledError) {
        setPhase("ready");
        setUploadProgress(0);
        return;
      }
      reportError(err, { feature: "upload", operation: "save_recording" });
      setError(uploadErrorMessage(err));
      setPhase("error");
    } finally {
      abortRef.current = null;
    }
  }, [finalized, wantsTranscript]);

  const save = useCallback(() => void runUpload(), [runUpload]);
  const retry = useCallback(() => {
    if (!finalized) {
      setError(null);
      setFinalizeProgress(0);
      setPhase("finalizing");
      setFinalizeAttempt((attempt) => attempt + 1);
      return;
    }
    void runUpload();
  }, [finalized, runUpload]);
  const cancel = useCallback(() => abortRef.current?.abort(), []);

  // Abort an upload the user navigated away from, rather than letting it run on
  // against a page that is gone.
  useEffect(() => () => abortRef.current?.abort(), []);

  const progress =
    phase === "finalizing"
      ? finalizeProgress * FINALIZE_WEIGHT
      : FINALIZE_WEIGHT + uploadProgress * (1 - FINALIZE_WEIGHT);

  return {
    phase,
    transcriptRequested,
    finalized,
    previewUrl,
    posterUrl,
    progress: phase === "uploaded" ? 1 : progress,
    step: toStep(phase, uploadPhase),
    detail: detailFor(phase, finalized),
    error,
    uploaded,
    save,
    cancel,
    retry,
  };
}

/**
 * Asks the API for a transcript, and **never fails the save**.
 *
 * Everything here is best-effort by construction, the same way `finalize.ts` is.
 * The recording is uploaded and playable by the time this runs; a browser that
 * cannot encode Opus, a recording with no speech in it, or a provider having a
 * bad afternoon are all reasons for there to be no transcript — none of them is
 * a reason to tell someone their five-minute take did not save. Every one of
 * them is also recoverable from the video's own page later.
 *
 * Returns whether the request was accepted, which is all the UI claims.
 */
async function requestTranscript(
  videoId: string,
  recording: Blob,
): Promise<boolean> {
  try {
    const audio = await extractAudio(recording);
    await transcriptsApi.create(videoId, audio);
    return true;
  } catch (error) {
    reportError(error, {
      feature: "transcripts",
      operation: "request_after_upload",
      level: "warning",
      resourceId: videoId,
    });
    return false;
  }
}

function toStep(
  phase: ProcessingPhase,
  uploadPhase: UploadPhase,
): ProcessingStep {
  if (phase === "uploaded") return "done";
  if (phase === "finalizing") return "finalizing";
  if (phase === "transcribing") return "transcribing";
  if (phase === "uploading") {
    return uploadPhase === "finishing" || uploadPhase === "done"
      ? "finishing"
      : "uploading";
  }
  return "finalizing";
}

function detailFor(
  phase: ProcessingPhase,
  finalized: FinalizedRecording | null,
): string | null {
  if (phase === "finalizing") {
    return "Optimizing playback and creating a thumbnail.";
  }
  if (phase === "ready" && finalized && !finalized.remuxed) {
    // Honest rather than silent: the file plays, but seeking may be imprecise.
    return "Playback is ready, but seeking may be less precise.";
  }
  return null;
}

/**
 * `getDisplayMedia` reports the surface the user actually picked, which is not
 * necessarily the one they asked for — the browser's picker has the final say.
 */
function surfaceToRecordingMode(
  surface: "monitor" | "window" | "browser" | null,
): "screen" | "window" | "tab" | undefined {
  switch (surface) {
    case "monitor":
      return "screen";
    case "window":
      return "window";
    case "browser":
      return "tab";
    default:
      return undefined;
  }
}
