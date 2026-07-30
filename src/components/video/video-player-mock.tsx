"use client";

import { useEffect, useRef } from "react";
import { Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatClock } from "@/lib/mock-data";
import type { Chapter } from "@/lib/types";

export function VideoPlayerMock({
  code,
  hasCamera,
  durationSeconds,
  chapters,
  t,
  setT,
  playing,
  setPlaying,
}: {
  code: string;
  hasCamera: boolean;
  durationSeconds: number;
  chapters: Chapter[];
  t: number;
  setT: (t: number) => void;
  playing: boolean;
  setPlaying: (playing: boolean) => void;
}) {
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    intervalRef.current = window.setInterval(() => {
      setT(t >= durationSeconds ? 0 : t + 1);
    }, 900);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, t, durationSeconds]);

  const progress = Math.min(100, (t / durationSeconds) * 100);

  return (
    <div className="overflow-hidden rounded-[22px] border border-border bg-[#0c0c10]">
      <div className="bg-scan-dark relative flex aspect-video items-center justify-center px-6">
        <span className="text-center font-mono text-[11px] tracking-[0.18em] text-white/40 uppercase">
          <span className="hidden sm:inline">Screen recording 16:9 · </span>
          {code}
        </span>
        {hasCamera && (
          <div className="absolute bottom-4.5 left-4.5 flex size-[86px] items-center justify-center rounded-full border-[3px] border-white/85 bg-[#1b1b22] bg-[length:auto] [background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.09)_0_1px,transparent_1px_9px)]">
            <span className="font-mono text-[9px] text-white/45">CAM</span>
          </div>
        )}
        <Button
          variant="ghost"
          onClick={() => setPlaying(!playing)}
          className="absolute inset-0 h-auto w-auto cursor-pointer rounded-none hover:bg-transparent"
          aria-label={playing ? "Pause" : "Play"}
        />
      </div>
      <div className="flex flex-col gap-2.5 bg-[#0c0c10] px-4 pt-3 pb-3.5">
        <div className="relative h-1.5 rounded-full bg-white/15">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-primary transition-[width]"
            style={{ width: `${progress}%` }}
          />
          {chapters.map((c, i) => (
            <div
              key={i}
              title={c.title}
              className="absolute top-[-3px] h-3 w-[3px] rounded-full bg-white/75"
              style={{ left: `${(c.t / durationSeconds) * 100}%` }}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setPlaying(!playing)}
            aria-label={playing ? "Pause" : "Play"}
            className="size-8.5 rounded-full bg-white text-[#0c0c10] hover:bg-white/90 hover:text-[#0c0c10]"
          >
            {playing ? (
              <Pause className="size-3.5 fill-current" />
            ) : (
              <Play className="ml-0.5 size-3.5 fill-current" />
            )}
          </Button>
          <span className="font-mono text-[12.5px] whitespace-nowrap text-white/80">
            {formatClock(t)} / {formatClock(durationSeconds)}
          </span>
          <div className="flex-1" />
          <span className={cn("rounded-full bg-white/12 px-2.5 py-1 text-[11.5px] font-bold text-white")}>
            1x
          </span>
          <span className="rounded-full bg-white/12 px-2.5 py-1 text-[11.5px] font-bold text-white">
            CC
          </span>
          <span className="hidden rounded-full bg-white/12 px-2.5 py-1 text-[11.5px] font-bold text-white sm:inline">
            Full screen
          </span>
        </div>
      </div>
    </div>
  );
}
