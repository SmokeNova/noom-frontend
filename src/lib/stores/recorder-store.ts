import { create } from "zustand";
import { stopStream } from "@/lib/recorder/capture";
import { removeSession, type OpfsRecordingBuffer } from "@/lib/recorder/opfs";

export type RecordingSource = "screen" | "tab" | "window";
export type RecordingQuality = "720p" | "1080p";
export type MediaPermissionState = "idle" | "requesting" | "granted" | "denied" | "unsupported";
export type DisplaySurface = "monitor" | "window" | "browser" | null;
export type RecorderPhase = "setup" | "recording" | "paused" | "stopped";

interface RecorderState {
  // new-recording dialog intent
  source: RecordingSource;
  mic: boolean;
  sysAudio: boolean;
  quality: RecordingQuality;
  draftTitle: string;
  /**
   * Where the finished take will be filed, picked on the save screen. `null` is
   * the library's top level ("Unsorted").
   *
   * It lives beside `draftTitle` rather than in the save screen's own state
   * because it is the same kind of thing — a decision about the recording that
   * `cleanupAndReset` must clear along with the take it belonged to, or the next
   * recording quietly inherits the last one's folder.
   */
  draftFolderId: string | null;

  // live-session state (in-memory only, carried from the dialog across /record -> /record/processing)
  micPermission: MediaPermissionState;
  micDevices: MediaDeviceInfo[];
  micDeviceId: string | null;
  micStream: MediaStream | null;
  displayStream: MediaStream | null;
  resolvedSource: DisplaySurface;
  gotSystemAudio: boolean;
  recorder: MediaRecorder | null;
  /**
   * A fallback, not the recording. Chunks are streamed to OPFS as they arrive
   * (§6.5) and the file there is what gets finalized; this array only matters if
   * OPFS is unavailable or a write failed mid-take, in which case losing the
   * take would be a far worse outcome than holding ~95 MB briefly.
   */
  chunks: Blob[];
  /** The OPFS sink for the take in progress. Null between recordings. */
  opfsBuffer: OpfsRecordingBuffer | null;
  /** Names this take's OPFS files, and survives into the processing screen. */
  sessionId: string | null;
  recordedBlob: Blob | null;
  recordedMimeType: string | null;
  /** The recorder's wall clock. The finalized container's duration supersedes it. */
  recordedDurationMs: number;
  mixerAudioContext: AudioContext | null;
  phase: RecorderPhase;
  errorMessage: string | null;

  setSource: (source: RecordingSource) => void;
  setMic: (mic: boolean) => void;
  setSysAudio: (sysAudio: boolean) => void;
  setQuality: (quality: RecordingQuality) => void;
  setDraftTitle: (title: string) => void;
  setDraftFolderId: (folderId: string | null) => void;

  setMicPermission: (state: MediaPermissionState) => void;
  setMicDevices: (devices: MediaDeviceInfo[]) => void;
  setMicDeviceId: (id: string | null) => void;
  setMicStream: (stream: MediaStream | null) => void;
  setDisplayStream: (stream: MediaStream | null) => void;
  setResolvedSource: (surface: DisplaySurface) => void;
  setGotSystemAudio: (value: boolean) => void;
  setRecorder: (recorder: MediaRecorder | null) => void;
  pushChunk: (chunk: Blob) => void;
  clearChunks: () => void;
  setOpfsBuffer: (buffer: OpfsRecordingBuffer | null) => void;
  setSessionId: (sessionId: string | null) => void;
  setRecordedResult: (blob: Blob | null, mimeType: string | null, durationMs: number) => void;
  setMixerAudioContext: (ctx: AudioContext | null) => void;
  setPhase: (phase: RecorderPhase) => void;
  setErrorMessage: (message: string | null) => void;

  /** Stops the display/mic streams and closes the mixer context once a recording has been
   * finalized into `recordedBlob` - releases the browser's sharing/mic indicators without
   * touching the recorded result or the dialog's preferences. */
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
  sysAudio: false,
  quality: "1080p" as RecordingQuality,
  draftTitle: "Untitled recording",
  draftFolderId: null as string | null,
};

const liveSessionDefaults = {
  micPermission: "idle" as MediaPermissionState,
  micDevices: [] as MediaDeviceInfo[],
  micDeviceId: null as string | null,
  micStream: null as MediaStream | null,
  displayStream: null as MediaStream | null,
  resolvedSource: null as DisplaySurface,
  gotSystemAudio: false,
  recorder: null as MediaRecorder | null,
  chunks: [] as Blob[],
  opfsBuffer: null as OpfsRecordingBuffer | null,
  sessionId: null as string | null,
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
  setMic: (mic) =>
    set((s) => {
      if (mic === s.mic) return {};
      if (mic) return { mic };
      stopStream(s.micStream);
      return { mic, micStream: null, micPermission: "idle" as MediaPermissionState };
    }),
  setSysAudio: (sysAudio) => set({ sysAudio }),
  setQuality: (quality) => set({ quality }),
  setDraftTitle: (draftTitle) => set({ draftTitle }),
  setDraftFolderId: (draftFolderId) => set({ draftFolderId }),

  setMicPermission: (micPermission) => set({ micPermission }),
  setMicDevices: (micDevices) => set({ micDevices }),
  setMicDeviceId: (micDeviceId) => set({ micDeviceId }),
  setMicStream: (micStream) => set({ micStream }),
  setDisplayStream: (displayStream) => set({ displayStream }),
  setResolvedSource: (resolvedSource) => set({ resolvedSource }),
  setGotSystemAudio: (gotSystemAudio) => set({ gotSystemAudio }),
  setRecorder: (recorder) => set({ recorder }),
  pushChunk: (chunk) => set((s) => ({ chunks: [...s.chunks, chunk] })),
  clearChunks: () => set({ chunks: [] }),
  setOpfsBuffer: (opfsBuffer) => set({ opfsBuffer }),
  setSessionId: (sessionId) => set({ sessionId }),
  setRecordedResult: (recordedBlob, recordedMimeType, recordedDurationMs) =>
    set({ recordedBlob, recordedMimeType, recordedDurationMs }),
  setMixerAudioContext: (mixerAudioContext) => set({ mixerAudioContext }),
  setPhase: (phase) => set({ phase }),
  setErrorMessage: (errorMessage) => set({ errorMessage }),

  releaseLiveStreams: () => {
    const s = get();
    stopStream(s.micStream);
    stopStream(s.displayStream);
    if (s.mixerAudioContext && s.mixerAudioContext.state !== "closed") {
      void s.mixerAudioContext.close();
    }
    set({
      micStream: null,
      displayStream: null,
      mixerAudioContext: null,
      recorder: null,
    });
  },

  cleanupAndReset: () => {
    const s = get();
    stopStream(s.micStream);
    stopStream(s.displayStream);
    // Abandoning a take means abandoning its OPFS files too. Not awaited: this
    // runs from unmount and navigation handlers, and a leftover file would be
    // swept by the recovery scan anyway.
    void s.opfsBuffer?.discard();
    if (!s.opfsBuffer && s.sessionId) void removeSession(s.sessionId);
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
