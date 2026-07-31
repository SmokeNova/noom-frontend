import { create } from "zustand";
import { stopStream } from "@/lib/recorder/capture";

export type RecordingSource = "screen" | "tab" | "window";
export type RecordingQuality = "720p" | "1080p" | "4K";
export type MediaPermissionState = "idle" | "requesting" | "granted" | "denied" | "unsupported";
export type DisplaySurface = "monitor" | "window" | "browser" | null;
export type RecorderPhase = "setup" | "recording" | "paused" | "stopped";

interface RecorderState {
  // setup-screen intent
  source: RecordingSource;
  mic: boolean;
  cam: boolean;
  sysAudio: boolean;
  quality: RecordingQuality;
  draftTitle: string;

  // live-session state (in-memory only, carried across /record -> /record/live -> /record/processing)
  micPermission: MediaPermissionState;
  camPermission: MediaPermissionState;
  micDevices: MediaDeviceInfo[];
  camDevices: MediaDeviceInfo[];
  micDeviceId: string | null;
  camDeviceId: string | null;
  micStream: MediaStream | null;
  camStream: MediaStream | null;
  displayStream: MediaStream | null;
  resolvedSource: DisplaySurface;
  gotSystemAudio: boolean;
  recorder: MediaRecorder | null;
  chunks: Blob[];
  recordedBlob: Blob | null;
  recordedMimeType: string | null;
  recordedDurationMs: number;
  mixerAudioContext: AudioContext | null;
  phase: RecorderPhase;
  errorMessage: string | null;

  setSource: (source: RecordingSource) => void;
  toggleMic: () => void;
  toggleCam: () => void;
  toggleSysAudio: () => void;
  setQuality: (quality: RecordingQuality) => void;
  setDraftTitle: (title: string) => void;

  setMicPermission: (state: MediaPermissionState) => void;
  setCamPermission: (state: MediaPermissionState) => void;
  setMicDevices: (devices: MediaDeviceInfo[]) => void;
  setCamDevices: (devices: MediaDeviceInfo[]) => void;
  setMicDeviceId: (id: string | null) => void;
  setCamDeviceId: (id: string | null) => void;
  setMicStream: (stream: MediaStream | null) => void;
  setCamStream: (stream: MediaStream | null) => void;
  setDisplayStream: (stream: MediaStream | null) => void;
  setResolvedSource: (surface: DisplaySurface) => void;
  setGotSystemAudio: (value: boolean) => void;
  setRecorder: (recorder: MediaRecorder | null) => void;
  pushChunk: (chunk: Blob) => void;
  clearChunks: () => void;
  setRecordedResult: (blob: Blob | null, mimeType: string | null, durationMs: number) => void;
  setMixerAudioContext: (ctx: AudioContext | null) => void;
  setPhase: (phase: RecorderPhase) => void;
  setErrorMessage: (message: string | null) => void;

  /** Stops the display/mic/cam streams and closes the mixer context once a recording
   * has been finalized into `recordedBlob` - releases the browser's sharing/mic/camera
   * indicators without touching the recorded result or the setup-screen preferences. */
  releaseLiveStreams: () => void;

  /** Stops every live stream/recorder/audio-context and resets to a pristine state.
   * Called from every exit path (cancel, discard-on-restart, tab close) so nothing
   * (permissions-in-use indicators, memory, stale state) survives into the next
   * session. Detaches the MediaRecorder's own listeners first so stopping it here never
   * triggers the recording page's finalize/navigate flow. */
  cleanupAndReset: () => void;
}

const setupDefaults = {
  source: "screen" as RecordingSource,
  mic: true,
  cam: true,
  sysAudio: false,
  quality: "1080p" as RecordingQuality,
  draftTitle: "Untitled recording",
};

const liveSessionDefaults = {
  micPermission: "idle" as MediaPermissionState,
  camPermission: "idle" as MediaPermissionState,
  micDevices: [] as MediaDeviceInfo[],
  camDevices: [] as MediaDeviceInfo[],
  micDeviceId: null as string | null,
  camDeviceId: null as string | null,
  micStream: null as MediaStream | null,
  camStream: null as MediaStream | null,
  displayStream: null as MediaStream | null,
  resolvedSource: null as DisplaySurface,
  gotSystemAudio: false,
  recorder: null as MediaRecorder | null,
  chunks: [] as Blob[],
  recordedBlob: null as Blob | null,
  recordedMimeType: null as string | null,
  recordedDurationMs: 0,
  mixerAudioContext: null as AudioContext | null,
  phase: "setup" as RecorderPhase,
  errorMessage: null as string | null,
};

export const useRecorderStore = create<RecorderState>()((set, get) => ({
  ...setupDefaults,
  ...liveSessionDefaults,

  setSource: (source) => set({ source }),
  toggleMic: () =>
    set((s) => {
      const mic = !s.mic;
      if (!mic) stopStream(s.micStream);
      return mic
        ? { mic }
        : { mic, micStream: null, micPermission: "idle", micDeviceId: null };
    }),
  toggleCam: () =>
    set((s) => {
      const cam = !s.cam;
      if (!cam) stopStream(s.camStream);
      return cam
        ? { cam }
        : { cam, camStream: null, camPermission: "idle", camDeviceId: null };
    }),
  toggleSysAudio: () => set((s) => ({ sysAudio: !s.sysAudio })),
  setQuality: (quality) => set({ quality }),
  setDraftTitle: (draftTitle) => set({ draftTitle }),

  setMicPermission: (micPermission) => set({ micPermission }),
  setCamPermission: (camPermission) => set({ camPermission }),
  setMicDevices: (micDevices) => set({ micDevices }),
  setCamDevices: (camDevices) => set({ camDevices }),
  setMicDeviceId: (micDeviceId) => set({ micDeviceId }),
  setCamDeviceId: (camDeviceId) => set({ camDeviceId }),
  setMicStream: (micStream) => set({ micStream }),
  setCamStream: (camStream) => set({ camStream }),
  setDisplayStream: (displayStream) => set({ displayStream }),
  setResolvedSource: (resolvedSource) => set({ resolvedSource }),
  setGotSystemAudio: (gotSystemAudio) => set({ gotSystemAudio }),
  setRecorder: (recorder) => set({ recorder }),
  pushChunk: (chunk) => set((s) => ({ chunks: [...s.chunks, chunk] })),
  clearChunks: () => set({ chunks: [] }),
  setRecordedResult: (recordedBlob, recordedMimeType, recordedDurationMs) =>
    set({ recordedBlob, recordedMimeType, recordedDurationMs }),
  setMixerAudioContext: (mixerAudioContext) => set({ mixerAudioContext }),
  setPhase: (phase) => set({ phase }),
  setErrorMessage: (errorMessage) => set({ errorMessage }),

  releaseLiveStreams: () => {
    const s = get();
    stopStream(s.micStream);
    stopStream(s.camStream);
    stopStream(s.displayStream);
    if (s.mixerAudioContext && s.mixerAudioContext.state !== "closed") {
      void s.mixerAudioContext.close();
    }
    set({
      micStream: null,
      camStream: null,
      displayStream: null,
      mixerAudioContext: null,
      recorder: null,
    });
  },

  cleanupAndReset: () => {
    const s = get();
    stopStream(s.micStream);
    stopStream(s.camStream);
    stopStream(s.displayStream);
    if (s.recorder && s.recorder.state !== "inactive") {
      s.recorder.ondataavailable = null;
      s.recorder.onstop = null;
      try {
        s.recorder.stop();
      } catch {
        // already stopping/inactive - nothing to do
      }
    }
    if (s.mixerAudioContext && s.mixerAudioContext.state !== "closed") {
      void s.mixerAudioContext.close();
    }
    set({ ...setupDefaults, ...liveSessionDefaults });
  },
}));
