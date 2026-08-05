import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Per-device recording preferences.
 *
 * `autoTranscript` used to live here and is gone: transcripts became a
 * server-side feature in Phase 7, so the preference moved to the profile row
 * behind `PATCH /me/preferences`. It decides what the *API* does with an
 * upload, and a copy in one browser's `localStorage` would disagree with the
 * server the moment the same account was used on a second machine.
 */
interface RecordingDefaultsState {
  micOn: boolean;
  startPrivate: boolean;
  toggle: (key: "micOn" | "startPrivate") => void;
}

export const useRecordingDefaultsStore = create<RecordingDefaultsState>()(
  persist(
    (set) => ({
      micOn: true,
      startPrivate: false,
      toggle: (key) => set((s) => ({ [key]: !s[key] })),
    }),
    // No `version`/`migrate`: an older payload's dead keys (`cameraBubble` from
    // when camera capture existed, `autoTranscript` from when transcripts were a
    // browser feature) are merged over the defaults and then simply never read,
    // while the live keys fall back to the initializer. Bumping the version
    // instead would only add a migration step to strip keys nothing looks at.
    { name: "noom-recording-defaults" }
  )
);
