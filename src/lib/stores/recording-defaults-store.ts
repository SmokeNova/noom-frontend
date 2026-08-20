import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Device-specific capture preferences. Product defaults live on the profile. */
interface RecordingDefaultsState {
  micOn: boolean;
  toggleMic: () => void;
}

export const useRecordingDefaultsStore = create<RecordingDefaultsState>()(
  persist(
    (set) => ({
      micOn: true,
      toggleMic: () => set((state) => ({ micOn: !state.micOn })),
    }),
    { name: "noom-recording-defaults" },
  ),
);
