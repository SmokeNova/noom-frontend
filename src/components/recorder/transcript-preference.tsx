"use client";

import { createContext, useContext } from "react";

/**
 * "Should this recording be transcribed when it saves?" — resolved on the
 * server, read by a client hook three components down.
 *
 * A context rather than a prop drilled through the page: the answer is needed
 * by `useRecordingUpload`, which is a hook the page calls rather than a
 * component it renders, and threading a boolean through the page's own
 * signature just to hand it back to a hook is the shape that goes stale.
 *
 * It is a single boolean because both halves of the decision are the server's:
 * whether the deployment has a provider at all, and whether this user asked
 * for it. Neither is something the browser can answer, and combining them here
 * means no consumer can check one and forget the other.
 */
const TranscriptPreferenceContext = createContext(false);

export function TranscriptPreferenceProvider({
  enabled,
  children,
}: {
  enabled: boolean;
  children: React.ReactNode;
}) {
  return (
    <TranscriptPreferenceContext.Provider value={enabled}>
      {children}
    </TranscriptPreferenceContext.Provider>
  );
}

export function useTranscriptPreference(): boolean {
  return useContext(TranscriptPreferenceContext);
}
