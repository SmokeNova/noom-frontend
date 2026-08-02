import { create } from "zustand";
import { persist } from "zustand/middleware";

interface RecordingDefaultsState {
  micOn: boolean;
  autoTranscript: boolean;
  startPrivate: boolean;
  toggle: (key: "micOn" | "autoTranscript" | "startPrivate") => void;
}

export const useRecordingDefaultsStore = create<RecordingDefaultsState>()(
  persist(
    (set) => ({
      micOn: true,
      autoTranscript: true,
      startPrivate: false,
      toggle: (key) => set((s) => ({ [key]: !s[key] })),
    }),
    // No `version`/`migrate`: an older payload's dead `cameraBubble` key (camera capture is
    // gone) is merged over the defaults and then simply never read, while `micOn` falls back
    // to the initializer. Bumping the version instead would only add a migration step to
    // strip a key nothing looks at.
    { name: "noom-recording-defaults" }
  )
);
