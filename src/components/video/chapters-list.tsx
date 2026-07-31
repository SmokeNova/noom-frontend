"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatClock } from "@/lib/mock-data";
import { VideoThumb } from "@/components/library/video-thumb";
import type { Chapter } from "@/lib/types";

function isActive(chapter: Chapter, next: Chapter | undefined, t: number) {
  return t >= chapter.t && (!next || t < next.t);
}

export function ChaptersList({
  chapters,
  activeT,
  onSeek,
  compact = false,
}: {
  chapters: Chapter[];
  activeT: number;
  onSeek: (t: number) => void;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      {chapters.map((chapter, i) => {
        const active = isActive(chapter, chapters[i + 1], activeT);
        if (compact) {
          return (
            <Button
              key={i}
              variant="ghost"
              onClick={() => onSeek(chapter.t)}
              className={cn(
                "h-auto justify-between gap-2.5 rounded-[14px] px-3 py-2.5 text-left whitespace-normal",
                active && "bg-primary-soft hover:bg-primary-soft"
              )}
            >
              <span className="truncate text-[13.5px] font-bold">{chapter.title}</span>
              <span className="flex-none font-mono text-[11.5px] text-muted-foreground">
                {formatClock(chapter.t)}
              </span>
            </Button>
          );
        }
        return (
          <Button
            key={i}
            variant="outline"
            onClick={() => onSeek(chapter.t)}
            className={cn(
              "h-auto justify-start gap-3 rounded-2xl px-2.5 py-2.5 text-left whitespace-normal",
              active && "border-transparent bg-primary-soft hover:bg-primary-soft"
            )}
          >
            <VideoThumb code="" className="aspect-video w-[62px] flex-none rounded-[9px]" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-[13.5px] font-bold">{chapter.title}</span>
              <span className="font-mono text-[11.5px] text-muted-foreground">
                {formatClock(chapter.t)}
              </span>
            </div>
          </Button>
        );
      })}
    </div>
  );
}
