"use client";

import { useEffect } from "react";
import { Square, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatClock } from "@/lib/format";
import { stopStream } from "@/lib/recorder/capture";
import { useRecordingSession } from "@/lib/recorder/use-recording-session";
import { useRecorderStore } from "@/lib/stores/recorder-store";

const SURFACE_LABEL: Record<string, string> = {
  monitor: "Full screen",
  window: "App window",
  browser: "Browser tab",
  screen: "Full screen",
  tab: "Browser tab",
};

/**
 * The recording controls, as a floating bar over whatever the user was already
 * doing.
 *
 * This replaces the full-screen `/record` route. Recording your screen is not
 * an activity that needs a page — the thing being recorded is somewhere else
 * entirely, usually another window — and taking over the app to say "you are
 * recording" cost the user the library, a video they wanted to reference, and
 * their place in it. Everything the route did is here; nothing else about the
 * app changes while a take is running.
 *
 * Mounted in the **root** layout on purpose. The Next.js root layout is the one
 * thing that survives every client-side navigation, so a take started on
 * `/library` outlives a trip to `/settings` and back. The recorder store is a
 * module-level Zustand store and survives with it; a full page load ends the
 * take, which is what the OPFS recovery prompt exists for.
 */
export function RecordingBanner() {
  const active = useRecorderStore((s) => s.displayStream !== null);

  /**
   * Release the camera/microphone/display tracks on `pagehide`. A tab close or
   * a back/forward-cache eviction skips React's unmount cleanup, so without this
   * the browser's own recording indicator can outlive the page. Registered here
   * rather than inside the live half so it is in place before a take starts.
   */
  useEffect(() => {
    const onPageHide = () => {
      const s = useRecorderStore.getState();
      stopStream(s.micStream);
      stopStream(s.displayStream);
    };
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, []);

  if (!active) return null;
  return <LiveBar />;
}

/**
 * Split out so that mounting *is* the reset.
 *
 * `useRecordingSession` holds a take's countdown, clock and paused/ended flags
 * in local state. When the session lived on a route those were discarded by
 * navigating away; here the parent is permanent, so a second recording would
 * have inherited the first one's "ended" and never started. Letting this
 * component appear and disappear with `displayStream` gives every take fresh
 * state without a single reset effect.
 */
function LiveBar() {
  const resolvedSource = useRecorderStore((s) => s.resolvedSource);
  const source = useRecorderStore((s) => s.source);
  // The stream, not the `mic` intent: a denied permission still leaves the
  // toggle on, and the bar must name what is genuinely being recorded.
  const gotMic = useRecorderStore((s) => !!s.micStream);
  const sysAudio = useRecorderStore((s) => s.sysAudio);
  const gotSystemAudio = useRecorderStore((s) => s.gotSystemAudio);

  const {
    countdown,
    elapsedSec,
    paused,
    ended,
    nearLimit,
    remainingSec,
    pause,
    resume,
    stop,
    restart,
    cancel,
  } = useRecordingSession();

  const label = SURFACE_LABEL[resolvedSource ?? ""] ?? SURFACE_LABEL[source] ?? "Screen";
  const live = countdown === 0 && !ended;
  // Chromium only offers the "Share audio" checkbox for tab/screen shares, and
  // Firefox and Safari drop the track with no error at all — say so rather than
  // shipping a silent video.
  const missingSystemAudio = live && sysAudio && !gotSystemAudio;

  const audioSummary = [gotMic && "mic", gotSystemAudio && "system audio"]
    .filter(Boolean)
    .join(" + ");

  return (
    <div className="pointer-events-none fixed inset-x-0 top-2.5 z-60 flex flex-col items-center gap-1.5 px-2.5 sm:top-3">
      <div
        className={cn(
          "animate-noom-rise pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 rounded-3xl px-3 py-2 shadow-[0_12px_30px_-12px_rgba(10,10,20,0.6)] sm:flex-nowrap sm:rounded-full sm:px-3.5",
          paused ? "bg-foreground text-background" : "bg-destructive text-destructive-foreground",
        )}
      >
        <span className="flex flex-none items-center gap-2 pl-1.5">
          <span
            className={cn(
              "size-2.5 flex-none rounded-full bg-current",
              !paused && live && "animate-noom-pulse",
            )}
          />
          <span className="text-[13.5px] font-extrabold tracking-tight whitespace-nowrap">
            {paused
              ? "Paused"
              : ended
                ? "Finishing…"
                : countdown > 0
                  ? `Starting in ${countdown}`
                  : "Recording"}
          </span>
        </span>

        <span className="font-mono text-[13px] tracking-tight opacity-90">
          {formatClock(elapsedSec)}
        </span>

        {nearLimit && (
          <span className="rounded-full bg-black/25 px-2 py-0.5 font-mono text-[11.5px] font-bold">
            {remainingSec}s left
          </span>
        )}

        {/* The detail that stops being interesting the moment the bar is narrow. */}
        <span className="hidden text-[12px] font-semibold opacity-80 lg:inline">
          {label}
          {audioSummary && ` · ${audioSummary}`}
        </span>

        <span className="hidden h-4 w-px flex-none bg-current/30 sm:block" />

        <span className="flex flex-none items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            disabled={!live}
            onClick={() => (paused ? resume() : pause())}
            className="h-8 rounded-full bg-white/18 px-3 text-[12.5px] font-bold text-current hover:bg-white/28 hover:text-current disabled:opacity-40"
          >
            {paused ? "Resume" : "Pause"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={!live}
            onClick={restart}
            className="hidden h-8 rounded-full bg-white/18 px-3 text-[12.5px] font-bold text-current hover:bg-white/28 hover:text-current disabled:opacity-40 sm:inline-flex"
          >
            Restart
          </Button>
          <Button
            size="sm"
            disabled={!live}
            onClick={stop}
            className="h-8 gap-1.5 bg-background px-3 text-[12.5px] text-foreground hover:bg-background hover:opacity-90"
          >
            <Square className="size-2.5 fill-current" strokeWidth={0} />
            Stop
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={cancel}
            title="Discard this recording"
            className="h-8 rounded-full px-2.5 text-[12.5px] font-bold text-current opacity-70 hover:bg-white/18 hover:text-current hover:opacity-100"
          >
            Discard
          </Button>
        </span>
      </div>

      {missingSystemAudio && (
        <span className="pointer-events-auto flex items-center gap-2 rounded-full bg-foreground px-3 py-1.5 text-[11.5px] font-semibold text-background">
          <VolumeX className="size-3.5" strokeWidth={2.25} />
          System audio isn&apos;t being recorded. Stop and start again, then select “Share audio” in
          the browser picker.
        </span>
      )}
    </div>
  );
}
