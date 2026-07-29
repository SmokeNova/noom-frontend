import { create } from "zustand";
import { persist } from "zustand/middleware";

interface RecordingDefaultsState {
  cameraBubble: boolean;
  autoTranscript: boolean;
  startPrivate: boolean;
  toggle: (key: "cameraBubble" | "autoTranscript" | "startPrivate") => void;
}

export const useRecordingDefaultsStore = create<RecordingDefaultsState>()(
  persist(
    (set) => ({
      cameraBubble: true,
      autoTranscript: true,
      startPrivate: false,
      toggle: (key) => set((s) => ({ [key]: !s[key] })),
    }),
    { name: "noom-recording-defaults" }
  )
);
