"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Square, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatClock } from "@/lib/mock-data";
import { useRecorderStore } from "@/lib/stores/recorder-store";
import { useRecordingSession } from "@/lib/recorder/use-recording-session";

const SURFACE_LABEL: Record<string, string> = {
  monitor: "Full screen",
  window: "App window",
  browser: "Browser tab",
  screen: "Full screen",
  tab: "Browser tab",
};

export default function RecordLivePage() {
  const router = useRouter();
  const resolvedSource = useRecorderStore((s) => s.resolvedSource);
  const source = useRecorderStore((s) => s.source);
  // The stream, not the `mic` intent: a denied permission still leaves the toggle on, and
  // the banner must name what is genuinely being recorded.
  const gotMic = useRecorderStore((s) => !!s.micStream);
  const sysAudio = useRecorderStore((s) => s.sysAudio);
  const gotSystemAudio = useRecorderStore((s) => s.gotSystemAudio);

  // One-time arrival guard: only the New recording dialog hands off a live displayStream.
  // Direct navigation/back-button here without one goes back to the library.
  const checkedArrival = useRef(false);
  useEffect(() => {
    if (checkedArrival.current) return;
    checkedArrival.current = true;
    if (!useRecorderStore.getState().displayStream) router.replace("/library");
  }, [router]);

  const {
    countdown,
    elapsedSec,
    paused,
    ended,
    nearLimit,
    remainingSec,
    displayStream,
    pause,
    resume,
    stop,
    restart,
    cancel,
  } = useRecordingSession();

  const label = SURFACE_LABEL[resolvedSource ?? ""] ?? SURFACE_LABEL[source] ?? "Screen";
  const live = countdown === 0 && !ended;
  // Chromium only offers the "Share audio" checkbox for tab/screen shares, and Firefox and
  // Safari drop the track with no error at all - say so rather than shipping a silent video.
  const missingSystemAudio = live && sysAudio && !gotSystemAudio;

  const audioSummary = [gotMic && "mic", gotSystemAudio && "system audio"]
    .filter(Boolean)
    .join(" + ");

  if (!displayStream) return null;

  return (
    <div className="bg-scan-dark relative flex min-h-dvh flex-col items-center justify-center bg-[#0c0c10] px-3 py-4">
      <div
        className={cn(
          "animate-noom-rise absolute inset-x-3 top-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-3xl px-5 py-3.5 text-center sm:inset-x-auto sm:flex-nowrap sm:rounded-full sm:px-6",
          paused ? "bg-white/12 text-white" : "bg-destructive text-destructive-foreground"
        )}
      >
        <span className="flex items-center gap-2.5">
          <span
            className={cn(
              "size-2.5 flex-none rounded-full bg-current",
              !paused && live && "animate-noom-pulse"
            )}
          />
          <span className="text-[14.5px] font-extrabold tracking-tight">
            {paused
              ? "Recording paused"
              : ended
                ? "Finishing recording…"
                : countdown > 0
                  ? "Recording starts in a moment…"
                  : "Recording your screen"}
          </span>
        </span>
        <span className="hidden h-4 w-px bg-current/35 sm:block" />
        <span className="font-mono text-[13px] tracking-tight opacity-90">
          {formatClock(elapsedSec)}
        </span>
        <span className="text-[12.5px] font-semibold opacity-80">
          {label}
          {audioSummary && ` · ${audioSummary}`}
        </span>
        {nearLimit && (
          <span className="rounded-full bg-black/25 px-2.5 py-0.5 font-mono text-[12px] font-bold">
            {remainingSec}s left
          </span>
        )}
      </div>

      <span className="font-mono text-[11px] tracking-[0.2em] text-white/30 uppercase">
        {label} capture
      </span>
      <div className="pointer-events-none absolute inset-3 rounded-[22px] border-[3px] border-primary" />

      {missingSystemAudio && (
        <div className="absolute top-[74px] flex items-center gap-2 rounded-full bg-black/60 px-3.5 py-1.5 text-[12px] font-semibold text-white/80 sm:top-[68px]">
          <VolumeX className="size-3.5" strokeWidth={2.25} />
          System audio isn&apos;t being captured — the picker&apos;s “Share audio” box wasn&apos;t
          ticked.
        </div>
      )}

      {countdown > 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70">
          <div className="animate-noom-pop flex size-[190px] items-center justify-center rounded-full bg-primary text-[84px] font-extrabold tracking-tight text-primary-foreground">
            {countdown}
          </div>
        </div>
      )}

      {ended && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70">
          <span className="text-sm font-bold text-white">Wrapping up…</span>
        </div>
      )}

      <div className="absolute bottom-4 left-1/2 flex max-w-[calc(100%-24px)] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/12 bg-[rgba(18,18,24,0.94)] px-3 py-2.5 backdrop-blur-md">
        <Button
          variant="ghost"
          size="lg"
          disabled={!live}
          onClick={() => (paused ? resume() : pause())}
          className="h-10 rounded-full bg-white/14 px-4.5 text-[13.5px] font-bold text-white hover:bg-white/22 hover:text-white disabled:opacity-40"
        >
          {paused ? "Resume" : "Pause"}
        </Button>
        <Button
          variant="ghost"
          size="lg"
          disabled={!live}
          onClick={restart}
          className="h-10 rounded-full bg-white/14 px-4.5 text-[13.5px] font-bold text-white hover:bg-white/22 hover:text-white disabled:opacity-40"
        >
          Restart
        </Button>
        <Button size="lg" disabled={!live} onClick={stop} className="gap-2">
          <Square className="size-2.75 fill-current" strokeWidth={0} />
          Stop
        </Button>
        <Button
          variant="ghost"
          size="lg"
          onClick={cancel}
          className="text-white/60 hover:bg-white/10 hover:text-white"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
