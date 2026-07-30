"use client";

import { useOnboardingStore, type OnboardingPrivacy } from "@/lib/stores/onboarding-store";
import { OnboardingNav } from "@/components/onboarding/onboarding-nav";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PRIVACY_OPTIONS: { id: OnboardingPrivacy; label: string; hint: string }[] = [
  { id: "private", label: "Only me", hint: "You share each one on purpose." },
  { id: "link", label: "Anyone with the link", hint: "Fastest way to send a video." },
];

export default function OnboardingWorkspacePage() {
  const workspaceName = useOnboardingStore((s) => s.workspaceName);
  const setWorkspaceName = useOnboardingStore((s) => s.setWorkspaceName);
  const defaultPrivacy = useOnboardingStore((s) => s.defaultPrivacy);
  const setDefaultPrivacy = useOnboardingStore((s) => s.setDefaultPrivacy);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[26px] leading-tight font-extrabold tracking-tight sm:text-[27px]">
            Set your default.
          </h1>
          <span className="text-sm text-muted-foreground">
            Change it per video anytime. Nothing is locked in.
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
            Workspace name
          </span>
          <input
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            placeholder="Maya's workspace"
            className="h-12 rounded-full border border-border bg-background px-4.5 text-[15px] font-semibold outline-none placeholder:font-medium placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/50"
          />
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
            New recordings start as
          </span>
          <div className="flex flex-col gap-2">
            {PRIVACY_OPTIONS.map((opt) => {
              const active = defaultPrivacy === opt.id;
              return (
                <Button
                  key={opt.id}
                  variant="outline"
                  onClick={() => setDefaultPrivacy(opt.id)}
                  className={cn(
                    "h-auto justify-start gap-3.5 rounded-[20px] border-2 px-3.5 py-3.5 text-left whitespace-normal",
                    active ? "border-primary bg-primary-soft hover:bg-primary-soft" : "border-border"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-5 flex-none items-center justify-center rounded-full border-2",
                      active ? "border-primary" : "border-border"
                    )}
                  >
                    {active && <span className="size-2.5 rounded-full bg-primary" />}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[14.5px] font-bold">{opt.label}</span>
                    <span className="text-[12.5px] text-muted-foreground">{opt.hint}</span>
                  </div>
                </Button>
              );
            })}
          </div>
        </div>
      </div>

      <OnboardingNav
        backHref="/onboarding/profile"
        backLabel="Back"
        nextHref="/onboarding/connect-ai"
        nextLabel="Continue"
      />
    </div>
  );
}
