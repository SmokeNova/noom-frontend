"use client";

import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

/**
 * One bar for the whole record → published journey (§17.1 `FinalizeProgress`,
 * `UploadProgress`).
 *
 * Deliberately one bar rather than two. The user is waiting for a single thing —
 * "is my recording saved yet" — and splitting it into "Processing 100%" followed
 * by "Uploading 0%" reads as the work restarting. The steps below name what is
 * happening; the bar answers how much is left.
 */
export type ProcessingStep = "finalizing" | "uploading" | "finishing" | "done";

const STEPS: { id: ProcessingStep; label: string }[] = [
  { id: "finalizing", label: "Preparing" },
  { id: "uploading", label: "Uploading" },
  { id: "finishing", label: "Finishing" },
];

export function UploadProgress({
  step,
  progress,
  detail,
}: {
  step: ProcessingStep;
  /** 0–1 across the whole journey. */
  progress: number;
  detail?: string | null;
}) {
  const percent = Math.round(Math.min(Math.max(progress, 0), 1) * 100);
  const activeIndex = STEPS.findIndex((s) => s.id === step);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[13.5px] font-bold">
          {step === "done" ? "Saved to your library" : (STEPS[activeIndex]?.label ?? "Working")}
        </span>
        <span className="font-mono text-[12.5px] text-muted-foreground tabular-nums">
          {percent}%
        </span>
      </div>

      <Progress value={percent} className="h-1.5" />

      <div className="flex items-center gap-3.5">
        {STEPS.map((s, index) => {
          const done = step === "done" || index < activeIndex;
          const active = index === activeIndex && step !== "done";
          return (
            <span
              key={s.id}
              className={cn(
                "flex items-center gap-1.5 text-[11.5px] font-semibold",
                done || active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  done ? "bg-primary" : active ? "animate-pulse bg-primary" : "bg-muted-foreground/40",
                )}
              />
              {s.label}
            </span>
          );
        })}
      </div>

      {detail && (
        <span className="text-wrap-pretty text-[12px] text-muted-foreground">{detail}</span>
      )}
    </div>
  );
}
