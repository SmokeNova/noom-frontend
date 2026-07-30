"use client";

import { useEffect } from "react";
import { stopStream } from "@/lib/recorder/capture";
import { useRecorderStore } from "@/lib/stores/recorder-store";

export default function RecordLayout({ children }: { children: React.ReactNode }) {
  // Last-resort net: browser back/forward cache eviction or a tab close skips React's
  // normal unmount cleanup, so nothing else here would ever stop these tracks.
  useEffect(() => {
    const onPageHide = () => {
      const s = useRecorderStore.getState();
      stopStream(s.micStream);
      stopStream(s.camStream);
      stopStream(s.displayStream);
    };
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, []);

  return <div className="min-h-dvh bg-background">{children}</div>;
}
