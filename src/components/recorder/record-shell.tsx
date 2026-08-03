"use client";

import { useEffect } from "react";
import { stopStream } from "@/lib/recorder/capture";
import { useRecorderStore } from "@/lib/stores/recorder-store";

/**
 * The client half of `/record`'s layout, split out so the layout itself can be
 * a Server Component and `await` the session check.
 *
 * All it does is release the camera/microphone/display tracks on `pagehide`:
 * a tab close or a back/forward-cache eviction skips React's normal unmount
 * cleanup, so without this the recording indicator can outlive the page.
 */
export function RecordShell({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const onPageHide = () => {
      const s = useRecorderStore.getState();
      stopStream(s.micStream);
      stopStream(s.displayStream);
    };
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, []);

  return <div className="min-h-dvh bg-background">{children}</div>;
}
