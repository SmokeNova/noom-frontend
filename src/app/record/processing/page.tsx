"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { VideoThumb } from "@/components/library/video-thumb";
import { cn } from "@/lib/utils";
import { useRecorderStore } from "@/lib/stores/recorder-store";
import { getVideoById } from "@/lib/mock-data";

const STEP_DEFS: [string, number][] = [
  ["Uploading", 35],
  ["Transcribing audio", 70],
  ["Finding chapters", 100],
];

export default function RecordProcessingPage() {
  const { draftTitle, setDraftTitle } = useRecorderStore();
  const [upload, setUpload] = useState(8);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    intervalRef.current = window.setInterval(() => {
      setUpload((u) => {
        if (u >= 100) {
          if (intervalRef.current) window.clearInterval(intervalRef.current);
          return 100;
        }
        return Math.min(100, u + 7);
      });
    }, 260);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, []);

  const justRecorded = getVideoById("1")!;
  const shareUrl = `noom.to/v/${justRecorded.slug}`;
  const [copied, setCopied] = useState(false);

  function copyLink() {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="flex min-h-dvh items-start justify-center px-4 py-8 sm:items-center sm:py-10">
      <div className="flex w-full max-w-[620px] flex-col gap-5.5 rounded-3xl border border-border bg-card p-6 sm:p-7.5">
        <div className="flex items-center gap-3.5">
          <div className="animate-noom-spin size-8.5 rounded-full border-[3px] border-primary-soft border-t-primary" />
          <div className="flex flex-col gap-0.5">
            <span className="text-[20px] font-extrabold tracking-tight">Almost ready</span>
            <span className="text-[13px] text-muted-foreground">
              Your link works the moment upload finishes.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-border bg-background p-3.5">
          <VideoThumb code="" className="aspect-video w-26 flex-none rounded-xl" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <input
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              className="h-10 w-full rounded-full border border-border bg-card px-3.5 text-sm font-bold outline-none focus:ring-2 focus:ring-ring/50"
            />
            <span className="font-mono text-[11.5px] text-muted-foreground">
              Title suggested from your transcript
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-[width]"
              style={{ width: `${upload}%` }}
            />
          </div>
          <div className="flex flex-col gap-2 pt-1">
            {STEP_DEFS.map(([label, at]) => {
              const done = upload >= at;
              const active = !done && upload >= at - 35;
              return (
                <div key={label} className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "size-5 flex-none rounded-full border-2",
                      done ? "border-primary bg-primary" : active ? "border-primary" : "border-border"
                    )}
                  />
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      done || active ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {done ? `${label} — done` : active ? `${label}…` : label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex h-12 items-center gap-2.5 rounded-full bg-primary-soft pr-1.5 pl-4.5">
          <span className="flex-1 truncate font-mono text-[13px] text-primary">{shareUrl}</span>
          <Button size="sm" className="h-9" onClick={copyLink}>
            {copied ? "Copied" : "Copy link"}
          </Button>
        </div>

        <Button variant="outline" size="lg" nativeButton={false} render={<Link href={`/library/${justRecorded.id}`} />}>
          Open video
        </Button>
      </div>
    </div>
  );
}
