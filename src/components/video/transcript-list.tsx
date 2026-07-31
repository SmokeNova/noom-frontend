"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatClock } from "@/lib/mock-data";
import type { TranscriptLine } from "@/lib/types";

function isActive(line: TranscriptLine, next: TranscriptLine | undefined, t: number) {
  return t >= line.t && (!next || t < next.t);
}

export function TranscriptList({
  lines,
  activeT,
  onSeek,
}: {
  lines: TranscriptLine[];
  activeT?: number;
  onSeek?: (t: number) => void;
}) {
  if (!onSeek) {
    return (
      <div className="flex flex-col gap-1">
        {lines.map((line, i) => (
          <div key={i} className="grid grid-cols-[44px_1fr] gap-2 py-1">
            <span className="font-mono text-[11px] leading-[1.55] text-muted-foreground">
              {formatClock(line.t)}
            </span>
            <span className="text-[13px] leading-[1.55]">{line.text}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5">
      {lines.map((line, i) => {
        const active = activeT !== undefined && isActive(line, lines[i + 1], activeT);
        return (
          <Button
            key={i}
            variant="ghost"
            onClick={() => onSeek(line.t)}
            className={cn(
              "grid h-auto grid-cols-[46px_1fr] gap-2.5 rounded-[14px] px-2.5 py-2 text-left whitespace-normal",
              active && "bg-primary-soft hover:bg-primary-soft"
            )}
          >
            <span
              className={cn(
                "font-mono text-[11.5px] leading-[1.5]",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              {formatClock(line.t)}
            </span>
            <span
              className={cn(
                "text-[13.5px] leading-[1.55]",
                active ? "font-semibold text-foreground" : "font-medium text-muted-foreground"
              )}
            >
              {line.text}
            </span>
          </Button>
        );
      })}
    </div>
  );
}
