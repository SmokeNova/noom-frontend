"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ALL_STEPS = ["/onboarding/workspace", "/onboarding/transcripts"];

export function OnboardingProgress({ aiEnabled }: { aiEnabled: boolean }) {
  const pathname = usePathname();
  const steps = aiEnabled ? ALL_STEPS : ALL_STEPS.slice(0, 1);
  const currentIndex = Math.max(0, steps.indexOf(pathname));

  return (
    <div className="flex flex-col gap-3">
      <span className="self-end font-mono text-[11.5px] text-muted-foreground">
        Step {currentIndex + 1} of {steps.length}
      </span>
      <div className="flex gap-1.5">
        {steps.map((step, index) => (
          <div
            key={step}
            className={cn(
              "h-[5px] flex-1 rounded-full transition-colors",
              index <= currentIndex ? "bg-primary" : "bg-border",
            )}
          />
        ))}
      </div>
    </div>
  );
}
