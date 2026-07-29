import { create } from "zustand";

export type RecordingSource = "screen" | "tab" | "window";
export type RecordingQuality = "720p" | "1080p" | "4K";

interface RecorderState {
  source: RecordingSource;
  mic: boolean;
  cam: boolean;
  sysAudio: boolean;
  quality: RecordingQuality;
  draftTitle: string;
  setSource: (source: RecordingSource) => void;
  toggleMic: () => void;
  toggleCam: () => void;
  toggleSysAudio: () => void;
  setQuality: (quality: RecordingQuality) => void;
  setDraftTitle: (title: string) => void;
  reset: () => void;
}

const initialState = {
  source: "screen" as RecordingSource,
  mic: true,
  cam: true,
  sysAudio: false,
  quality: "1080p" as RecordingQuality,
  draftTitle: "Untitled recording",
};

export const useRecorderStore = create<RecorderState>()((set) => ({
  ...initialState,
  setSource: (source) => set({ source }),
  toggleMic: () => set((s) => ({ mic: !s.mic })),
  toggleCam: () => set((s) => ({ cam: !s.cam })),
  toggleSysAudio: () => set((s) => ({ sysAudio: !s.sysAudio })),
  setQuality: (quality) => set({ quality }),
  setDraftTitle: (draftTitle) => set({ draftTitle }),
  reset: () => set(initialState),
}));
