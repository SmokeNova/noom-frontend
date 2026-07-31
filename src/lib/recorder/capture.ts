import type { RecordingQuality, RecordingSource } from "@/lib/stores/recorder-store";

export const RECORDING = {
  maxDurationSec: 300,
  warnAtSec: 270,
  videoBitsPerSecond: 2_500_000,
  audioBitsPerSecond: 128_000,
  qualityToResolution: {
    "720p": { width: 1280, height: 720 },
    "1080p": { width: 1920, height: 1080 },
    "4K": { width: 3840, height: 2160 },
  } satisfies Record<RecordingQuality, { width: number; height: number }>,
} as const;

const DISPLAY_SURFACE_HINT: Record<RecordingSource, string> = {
  screen: "monitor",
  tab: "browser",
  window: "window",
};

export type DisplaySurface = "monitor" | "window" | "browser" | null;

export class CaptureError extends Error {
  kind: "denied" | "cancelled" | "not-found" | "other";
  constructor(kind: CaptureError["kind"], message: string) {
    super(message);
    this.name = "CaptureError";
    this.kind = kind;
  }
}

// getDisplayMedia rejects with NotAllowedError both when the user cancels the native
// picker and when the permission is policy-denied - "cancelled" is the friendlier and
// far more common case, and both are recovered from the same way (try again).
function toDisplayCaptureError(err: unknown): CaptureError {
  if (err instanceof CaptureError) return err;
  const name = err instanceof DOMException ? err.name : undefined;
  if (name === "NotAllowedError") {
    return new CaptureError("cancelled", "Screen sharing was cancelled.");
  }
  if (name === "NotFoundError") {
    return new CaptureError("not-found", "No matching screen source was found.");
  }
  return new CaptureError("other", err instanceof Error ? err.message : "Screen capture failed.");
}

// getUserMedia's NotAllowedError has no "cancel" concept - it always means the
// permission was refused (either just now or by a prior browser-level block).
function toUserMediaError(err: unknown): CaptureError {
  if (err instanceof CaptureError) return err;
  const name = err instanceof DOMException ? err.name : undefined;
  if (name === "NotAllowedError" || name === "SecurityError") {
    return new CaptureError("denied", "Permission was denied.");
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return new CaptureError("not-found", "No matching device was found.");
  }
  return new CaptureError("other", err instanceof Error ? err.message : "Capture failed.");
}

export function isCaptureSupported(): boolean {
  return (
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getDisplayMedia === "function"
  );
}

export interface DisplayCaptureResult {
  stream: MediaStream;
  resolvedSurface: DisplaySurface;
  gotSystemAudio: boolean;
}

export async function getDisplayCapture(opts: {
  source: RecordingSource;
  quality: RecordingQuality;
  systemAudio: boolean;
}): Promise<DisplayCaptureResult> {
  const { width, height } = RECORDING.qualityToResolution[opts.quality];
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: {
        frameRate: { ideal: 30, max: 30 },
        width: { ideal: width },
        height: { ideal: height },
        displaySurface: DISPLAY_SURFACE_HINT[opts.source],
      },
      // Asking for audio at all is what puts the "share tab/system audio" checkbox in the
      // picker, and `systemAudio: "exclude"` only suppresses *system* audio - a user who
      // picks a tab could still hand us tab audio. Request none when the toggle is off.
      audio: opts.systemAudio ? { suppressLocalAudioPlayback: true } : false,
      systemAudio: opts.systemAudio ? "include" : "exclude",
      selfBrowserSurface: "exclude",
      surfaceSwitching: "include",
      preferCurrentTab: false,
    } as DisplayMediaStreamOptions);

    // Belt and braces: whatever the picker did, the toggle stays authoritative.
    if (!opts.systemAudio) {
      stream.getAudioTracks().forEach((track) => {
        track.stop();
        stream.removeTrack(track);
      });
    }

    const [videoTrack] = stream.getVideoTracks();
    const resolvedSurface = (videoTrack?.getSettings() as MediaTrackSettings & {
      displaySurface?: DisplaySurface;
    })?.displaySurface ?? null;

    return {
      stream,
      resolvedSurface,
      gotSystemAudio: stream.getAudioTracks().length > 0,
    };
  } catch (err) {
    throw toDisplayCaptureError(err);
  }
}

export async function getMicStream(deviceId?: string | null): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
      },
    });
  } catch (err) {
    throw toUserMediaError(err);
  }
}

export async function getCameraStream(deviceId?: string | null): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 640 },
        height: { ideal: 640 },
        ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
      },
    });
  } catch (err) {
    throw toUserMediaError(err);
  }
}

export async function listDevices(): Promise<{
  mics: MediaDeviceInfo[];
  cams: MediaDeviceInfo[];
}> {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return {
    mics: devices.filter((d) => d.kind === "audioinput"),
    cams: devices.filter((d) => d.kind === "videoinput"),
  };
}

export function stopStream(stream: MediaStream | null | undefined): void {
  stream?.getTracks().forEach((track) => track.stop());
}

/** Mixes mic + display (system/tab) audio into a single track via Web Audio, per the
 * IMPLEMENTATION_PLAN.md §6.2 pattern: MediaRecorder only takes one audio track. */
export function mixAudioTracks(
  micStream: MediaStream | null,
  displayStream: MediaStream | null
): { track: MediaStreamTrack | null; audioContext: AudioContext | null } {
  const sources = [micStream, displayStream].filter(
    (s): s is MediaStream => !!s && s.getAudioTracks().length > 0
  );
  if (sources.length === 0) return { track: null, audioContext: null };

  const ctx = new AudioContext();
  const dest = ctx.createMediaStreamDestination();
  for (const s of sources) {
    const src = ctx.createMediaStreamSource(s);
    const gain = ctx.createGain();
    gain.gain.value = s === micStream ? 1.0 : 0.7; // duck system/tab audio under the voice
    src.connect(gain).connect(dest);
  }
  return { track: dest.stream.getAudioTracks()[0] ?? null, audioContext: ctx };
}

const MIME_CANDIDATES = [
  "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
];

export function pickSupportedMimeType(): string {
  return (
    MIME_CANDIDATES.find((t) => MediaRecorder.isTypeSupported(t)) ?? MIME_CANDIDATES[MIME_CANDIDATES.length - 1]
  );
}
