"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const STEPS = ["/onboarding/profile", "/onboarding/workspace", "/onboarding/transcripts"];

export function OnboardingProgress() {
  const pathname = usePathname();
  const currentIndex = Math.max(0, STEPS.indexOf(pathname));

  return (
    <div className="flex flex-col gap-3">
      <span className="self-end font-mono text-[11.5px] text-muted-foreground">
        Step {currentIndex + 1} of {STEPS.length}
      </span>
      <div className="flex gap-1.5">
        {STEPS.map((step, i) => (
          <div
            key={step}
            className={cn(
              "h-[5px] flex-1 rounded-full transition-colors",
              i <= currentIndex ? "bg-primary" : "bg-border"
            )}
          />
        ))}
      </div>
    </div>
  );
}
