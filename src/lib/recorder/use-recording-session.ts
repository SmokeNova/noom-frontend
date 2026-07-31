"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import fixWebmDuration from "fix-webm-duration";
import { mixAudioTracks, pickSupportedMimeType, RECORDING } from "@/lib/recorder/capture";
import {
  createCompositor,
  defaultBubblePosition,
  isCompositingSupported,
  type BubblePosition,
  type BubbleSize,
  type CompositorHandle,
} from "@/lib/recorder/compositor";
import { useRecorderStore } from "@/lib/stores/recorder-store";

const COUNTDOWN_START = 3;
const COUNTDOWN_TICK_MS = 900;
const TICK_MS = 200;
const DEFAULT_BUBBLE_SIZE: BubbleSize = "md";

/** Drives the real MediaRecorder lifecycle for /record/live: countdown, capture,
 * pause/resume, restart, the 5-minute cap, and the browser's native "Stop sharing"
 * control - all against `useRecorderStore`'s live-session fields. */
export function useRecordingSession() {
  const router = useRouter();
  const displayStream = useRecorderStore((s) => s.displayStream);
  const camStream = useRecorderStore((s) => s.camStream);

  const [countdown, setCountdown] = useState(COUNTDOWN_START);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);
  const [bubblePosition, setBubblePositionState] = useState<BubblePosition>(() =>
    defaultBubblePosition(DEFAULT_BUBBLE_SIZE)
  );
  const [bubbleSize, setBubbleSizeState] = useState<BubbleSize>(DEFAULT_BUBBLE_SIZE);

  const startedAtRef = useRef(0);
  const pausedAtRef = useRef<number | null>(null);
  const startedRecordingRef = useRef(false);
  const compositorRef = useRef<CompositorHandle | null>(null);
  const bubblePositionRef = useRef(bubblePosition);
  const bubbleSizeRef = useRef(bubbleSize);

  const setBubble = useCallback((position: BubblePosition, size: BubbleSize) => {
    bubblePositionRef.current = position;
    bubbleSizeRef.current = size;
    setBubblePositionState(position);
    setBubbleSizeState(size);
    compositorRef.current?.setBubble(position, size);
  }, []);

  const finalize = useCallback(async () => {
    const s = useRecorderStore.getState();
    compositorRef.current?.stop();
    compositorRef.current = null;
    const mimeType = s.recorder?.mimeType || "video/webm";
    let blob: Blob = new Blob(s.chunks, { type: mimeType });
    // Stopping while paused: the clock froze at pausedAtRef, and the recorder captured
    // nothing since. Measuring to `now` would pad the duration with the paused gap.
    const durationMs = (pausedAtRef.current ?? Date.now()) - startedAtRef.current;
    if (mimeType.includes("webm")) {
      try {
        blob = await fixWebmDuration(blob, durationMs, { logger: false });
      } catch {
        // best-effort - an unpatched duration still plays, just may mis-seek
      }
    }
    s.setRecordedResult(blob, mimeType, durationMs);
    s.releaseLiveStreams();
    s.setPhase("stopped");
    router.push("/record/processing");
  }, [router]);

  const buildAndStart = useCallback(() => {
    const s = useRecorderStore.getState();
    if (!s.displayStream) return;
    const { track: audioTrack, audioContext } = mixAudioTracks(s.micStream, s.displayStream);

    // Discard any compositor from a previous take (e.g. Restart) before wiring a new one.
    compositorRef.current?.stop();
    compositorRef.current = null;

    let videoTrack = s.displayStream.getVideoTracks()[0];
    if (s.cam && s.camStream && isCompositingSupported()) {
      const compositor = createCompositor({
        displayStream: s.displayStream,
        camStream: s.camStream,
        initialPosition: bubblePositionRef.current,
        initialSize: bubbleSizeRef.current,
      });
      compositorRef.current = compositor;
      videoTrack = compositor.stream.getVideoTracks()[0];
    }

    const tracks: MediaStreamTrack[] = [videoTrack];
    if (audioTrack) tracks.push(audioTrack);
    const combined = new MediaStream(tracks);

    const mimeType = pickSupportedMimeType();
    const recorder = new MediaRecorder(combined, {
      mimeType,
      videoBitsPerSecond: RECORDING.videoBitsPerSecond,
      audioBitsPerSecond: RECORDING.audioBitsPerSecond,
    });
    s.clearChunks();
    recorder.ondataavailable = (e) => {
      if (e.data.size) useRecorderStore.getState().pushChunk(e.data);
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
    if (pausedAtRef.current) startedAtRef.current += Date.now() - pausedAtRef.current;
    pausedAtRef.current = null;
    setPaused(false);
    useRecorderStore.getState().setPhase("recording");
  }, []);

  const restart = useCallback(() => {
    const s = useRecorderStore.getState();
    const track = s.displayStream?.getVideoTracks()[0];
    if (!s.displayStream || !track || track.readyState === "ended") {
      router.replace("/record");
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
    buildAndStart();
  }, [buildAndStart, router]);

  const cancel = useCallback(() => {
    compositorRef.current?.stop();
    compositorRef.current = null;
    useRecorderStore.getState().cleanupAndReset();
    router.push("/library");
  }, [router]);

  // Safety net for navigating away without an explicit Stop/Cancel (e.g. browser back).
  // No-op if already stopped by finalize()/cancel() - compositor.stop() is idempotent.
  useEffect(() => {
    return () => compositorRef.current?.stop();
  }, []);

  return {
    countdown,
    elapsedSec: Math.floor(elapsedMs / 1000),
    bubblePosition,
    bubbleSize,
    setBubble,
    paused,
    ended,
    nearLimit: elapsedMs >= RECORDING.warnAtSec * 1000,
    remainingSec: Math.max(0, RECORDING.maxDurationSec - Math.floor(elapsedMs / 1000)),
    displayStream,
    camStream,
    pause,
    resume,
    stop,
    restart,
    cancel,
  };
}
