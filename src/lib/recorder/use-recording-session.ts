"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  mixAudioTracks,
  pickSupportedMimeType,
  RECORDING,
} from "@/lib/recorder/capture";
import {
  isOpfsSupported,
  newSessionId,
  OpfsRecordingBuffer,
} from "@/lib/recorder/opfs";
import { useRecorderStore } from "@/lib/stores/recorder-store";
import { reportError } from "@/lib/observability/report-error";

const COUNTDOWN_START = 3;
const COUNTDOWN_TICK_MS = 900;
const TICK_MS = 200;

/**
 * Drives the real MediaRecorder lifecycle: countdown, capture, pause/resume,
 * restart, the 5-minute cap, and the browser's native "Stop sharing" control —
 * all against `useRecorderStore`'s live-session fields.
 *
 * Called from `RecordingBanner`, which floats over whatever page the user is
 * on. The only navigation it performs is the one at the end of a take, to
 * `/record/processing`: cancelling or restarting leaves the user exactly where
 * they are, because they never went anywhere to begin with.
 */
export function useRecordingSession() {
  const router = useRouter();
  const displayStream = useRecorderStore((s) => s.displayStream);

  const [countdown, setCountdown] = useState(COUNTDOWN_START);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);

  const startedAtRef = useRef(0);
  const pausedAtRef = useRef<number | null>(null);
  const startedRecordingRef = useRef(false);

  /**
   * Hands the raw capture off to `/record/processing`, which does the expensive
   * part (remux, poster frame, upload) where there is a screen to show progress
   * on. Nothing is re-encoded here.
   */
  const finalize = useCallback(async () => {
    const s = useRecorderStore.getState();
    const mimeType = s.recorder?.mimeType || "video/webm";

    // Stopping while paused: the clock froze at pausedAtRef, and the recorder captured
    // nothing since. Measuring to `now` would pad the duration with the paused gap.
    const durationMs =
      (pausedAtRef.current ?? Date.now()) - startedAtRef.current;

    /**
     * Prefer the OPFS file: it is disk-backed, so slicing it for upload later
     * never makes the whole recording resident. The in-memory chunks are the
     * fallback for a browser without OPFS or a write that failed mid-take —
     * losing a five-minute recording to a storage hiccup is not an acceptable
     * trade for tidier memory.
     */
    const file = (await s.opfsBuffer?.close(mimeType)) ?? null;
    const blob: Blob = file ?? new Blob(s.chunks, { type: mimeType });

    s.setOpfsBuffer(null);
    s.setRecordedResult(blob, mimeType, durationMs);
    // Once the recording is safely in `recordedBlob` the chunks are dead weight,
    // and they are the largest thing this store holds.
    if (file) s.clearChunks();
    s.releaseLiveStreams();
    s.setPhase("stopped");
    router.push("/record/processing");
  }, [router]);

  const buildAndStart = useCallback(() => {
    const s = useRecorderStore.getState();
    if (!s.displayStream) return;
    const { track: audioTrack, audioContext } = mixAudioTracks(
      s.micStream,
      s.displayStream,
    );

    const tracks: MediaStreamTrack[] = [s.displayStream.getVideoTracks()[0]];
    if (audioTrack) tracks.push(audioTrack);
    const combined = new MediaStream(tracks);

    const mimeType = pickSupportedMimeType();
    const recorder = new MediaRecorder(combined, {
      mimeType,
      videoBitsPerSecond: RECORDING.videoBitsPerSecond,
      audioBitsPerSecond: RECORDING.audioBitsPerSecond,
    });
    s.clearChunks();

    /**
     * Open the OPFS sink for this take (§6.5). Started here rather than awaited
     * before `recorder.start()`: the buffer only needs to exist by the time the
     * first chunk arrives a second later, and awaiting would put a filesystem
     * round trip between the countdown ending and the recording starting.
     */
    const sessionId = newSessionId();
    s.setSessionId(sessionId);
    if (isOpfsSupported()) {
      void OpfsRecordingBuffer.open(sessionId)
        .then((buffer) => {
          const current = useRecorderStore.getState();
          // The take may already be over — a two-second recording can outrun
          // this. Discard rather than attach a sink to a finished session.
          if (current.recorder !== recorder) {
            void buffer.discard();
            return;
          }
          current.setOpfsBuffer(buffer);
          /**
           * Re-read after attaching, not before. `setOpfsBuffer` is synchronous
           * and no event can fire between these two lines, so every chunk is
           * either already in this array or will arrive at a handler that can
           * see the buffer — and none can be in neither.
           */
          for (const chunk of useRecorderStore.getState().chunks)
            buffer.write(chunk);
        })
        .catch((error) => {
          // No OPFS this time; the in-memory chunks carry the recording.
          reportError(error, {
            feature: "recorder",
            operation: "open_recording_buffer",
            level: "warning",
          });
        });
    }

    recorder.ondataavailable = (e) => {
      if (!e.data.size) return;
      const current = useRecorderStore.getState();
      /**
       * Every chunk goes to both sinks until the OPFS file is confirmed healthy
       * at `close()`. Dropping the in-memory copy the moment a buffer exists
       * would mean a write failure at minute four silently truncates the take.
       */
      current.pushChunk(e.data);
      current.opfsBuffer?.write(e.data);
    };
    recorder.onstop = () => void finalize();
    s.setRecorder(recorder);
    s.setMixerAudioContext(audioContext);
    recorder.start(1000);

    startedAtRef.current = Date.now();
    pausedAtRef.current = null;
    setPaused(false);
    setElapsedMs(0);
    s.setPhase("recording");
  }, [finalize]);

  const stop = useCallback(() => {
    const recorder = useRecorderStore.getState().recorder;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }, []);

  // Countdown, then start capturing - runs once per live streams instance.
  useEffect(() => {
    if (!displayStream || startedRecordingRef.current) return;
    let count = COUNTDOWN_START;
    setCountdown(count);
    const id = window.setInterval(() => {
      count -= 1;
      if (count <= 0) {
        window.clearInterval(id);
        setCountdown(0);
        startedRecordingRef.current = true;
        buildAndStart();
        return;
      }
      setCountdown(count);
    }, COUNTDOWN_TICK_MS);
    return () => window.clearInterval(id);
  }, [displayStream, buildAndStart]);

  // Elapsed-time ticker + the 5-minute hard cap.
  useEffect(() => {
    if (countdown > 0 || paused || ended) return;
    const id = window.setInterval(() => {
      const elapsed = Date.now() - startedAtRef.current;
      setElapsedMs(elapsed);
      if (elapsed >= RECORDING.maxDurationSec * 1000) stop();
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [countdown, paused, ended, stop]);

  // The browser/OS's own "Stop sharing" control ends the display track natively.
  useEffect(() => {
    const track = displayStream?.getVideoTracks()[0];
    if (!track) return;
    const onEnded = () => {
      setEnded(true);
      stop();
    };
    track.addEventListener("ended", onEnded);
    return () => track.removeEventListener("ended", onEnded);
  }, [displayStream, stop]);

  const pause = useCallback(() => {
    const recorder = useRecorderStore.getState().recorder;
    if (!recorder || recorder.state !== "recording") return;
    recorder.pause();
    pausedAtRef.current = Date.now();
    setPaused(true);
    useRecorderStore.getState().setPhase("paused");
  }, []);

  const resume = useCallback(() => {
    const recorder = useRecorderStore.getState().recorder;
    if (!recorder || recorder.state !== "paused") return;
    recorder.resume();
    if (pausedAtRef.current)
      startedAtRef.current += Date.now() - pausedAtRef.current;
    pausedAtRef.current = null;
    setPaused(false);
    useRecorderStore.getState().setPhase("recording");
  }, []);

  const restart = useCallback(() => {
    const s = useRecorderStore.getState();
    const track = s.displayStream?.getVideoTracks()[0];
    if (!s.displayStream || !track || track.readyState === "ended") {
      // The share was revoked from the browser's own bar, so there is nothing
      // left to restart into. Clearing `displayStream` takes the banner down
      // with it; the user is left on the page they were already on.
      s.cleanupAndReset();
      return;
    }
    const recorder = s.recorder;
    if (recorder && recorder.state !== "inactive") {
      // Detach first - this take is discarded, it must not trigger finalize/navigate.
      recorder.ondataavailable = null;
      recorder.onstop = null;
      recorder.stop();
    }
    if (s.mixerAudioContext && s.mixerAudioContext.state !== "closed") {
      void s.mixerAudioContext.close();
    }
    // The discarded take's OPFS file goes with it — `buildAndStart` opens a new
    // session, so without this the old file would be left for the recovery scan
    // to offer back as if the user had lost it.
    void s.opfsBuffer?.discard();
    s.setOpfsBuffer(null);
    buildAndStart();
  }, [buildAndStart]);

  const cancel = useCallback(() => {
    useRecorderStore.getState().cleanupAndReset();
  }, []);

  return {
    countdown,
    elapsedSec: Math.floor(elapsedMs / 1000),
    paused,
    ended,
    nearLimit: elapsedMs >= RECORDING.warnAtSec * 1000,
    remainingSec: Math.max(
      0,
      RECORDING.maxDurationSec - Math.floor(elapsedMs / 1000),
    ),
    displayStream,
    pause,
    resume,
    stop,
    restart,
    cancel,
  };
}
