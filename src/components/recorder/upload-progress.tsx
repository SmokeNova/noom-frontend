"use client";

import { Check } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

/** The record-to-library journey, presented as a vertical progress timeline. */
export type ProcessingStep =
  "finalizing" | "uploading" | "finishing" | "transcribing" | "done";

const STEPS: { id: Exclude<ProcessingStep, "done">; label: string }[] = [
  { id: "finalizing", label: "Preparing recording" },
  { id: "uploading", label: "Uploading recording" },
  { id: "finishing", label: "Saving to library" },
  { id: "transcribing", label: "Starting transcript" },
];

export function UploadProgress({
  step,
  detail,
  includeTranscript = false,
}: {
  step: ProcessingStep;
  detail?: string | null;
  includeTranscript?: boolean;
}) {
  const steps = includeTranscript
    ? STEPS
    : STEPS.filter((item) => item.id !== "transcribing");
  const activeIndex = steps.findIndex((item) => item.id === step);

  return (
    <ol className="flex flex-col" aria-label="Saving progress">
      {steps.map((item, index) => {
        const done = step === "done" || index < activeIndex;
        const active = index === activeIndex && step !== "done";

        return (
          <li key={item.id} className="relative flex gap-3.5 pb-4 last:pb-0">
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-6 left-[9px] h-[calc(100%-14px)] w-px",
                  done ? "bg-primary/45" : "bg-border",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 mt-0.5 flex size-5 flex-none items-center justify-center rounded-full border",
                done
                  ? "border-primary bg-primary text-primary-foreground"
                  : active
                    ? "border-primary/30 bg-primary-soft"
                    : "border-border bg-background text-muted-foreground",
              )}
            >
              {done ? (
                <Check className="size-3" strokeWidth={3} />
              ) : active ? (
                <Spinner
                  size="sm"
                  label={`${item.label} in progress`}
                  className="scale-75"
                />
              ) : (
                <span className="size-1.5 rounded-full bg-muted-foreground/35" />
              )}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">
              <span
                className={cn(
                  "text-[13px] font-bold",
                  done || active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {item.label}
              </span>
              {active && detail && (
                <span className="text-wrap-pretty text-[12px] text-muted-foreground">
                  {detail}
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
