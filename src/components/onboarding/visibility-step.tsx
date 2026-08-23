"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { completeOnboarding } from "@/app/onboarding/actions";
import { FormError } from "@/components/form/form-error";
import { OnboardingNav } from "@/components/onboarding/onboarding-nav";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Button } from "@/components/ui/button";
import type { OnboardingVisibility } from "@/lib/onboarding";
import { cn } from "@/lib/utils";

const PRIVACY_OPTIONS: { id: OnboardingVisibility; label: string; hint: string }[] = [
  { id: "private", label: "Only me", hint: "Private until you choose to share it." },
  { id: "link", label: "Anyone with the link", hint: "Anyone with the link can watch." },
];

/**
 * The sharing-default step. It is the complete flow when AI is unavailable;
 * otherwise it leads to the transcript-default step.
 */
export function OnboardingVisibilityStep({
  initialVisibility,
  aiEnabled,
}: {
  initialVisibility: OnboardingVisibility;
  aiEnabled: boolean;
}) {
  const router = useRouter();
  const [defaultVisibility, setDefaultVisibility] = useState(initialVisibility);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();

  function finishWithoutAi() {
    setError(null);
    startSaving(async () => {
      const result = await completeOnboarding({
        defaultVisibility,
        transcriptsEnabled: false,
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.refresh();
      router.replace("/library");
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[26px] leading-tight font-extrabold tracking-tight sm:text-[27px]">
            How should new recordings be shared?
          </h1>
          <span className="text-sm text-muted-foreground">
            You can change this for any recording before or after sharing.
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-2">
            {PRIVACY_OPTIONS.map((option) => {
              const active = defaultVisibility === option.id;
              return (
                <Button
                  key={option.id}
                  variant="outline"
                  aria-pressed={active}
                  onClick={() => setDefaultVisibility(option.id)}
                  className={cn(
                    "h-auto justify-start gap-3.5 rounded-[20px] border-2 px-3.5 py-3.5 text-left whitespace-normal",
                    active ? "border-primary bg-primary-soft hover:bg-primary-soft" : "border-border",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-5 flex-none items-center justify-center rounded-full border-2",
                      active ? "border-primary" : "border-border",
                    )}
                  >
                    {active && <span className="size-2.5 rounded-full bg-primary" />}
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[14.5px] font-bold">{option.label}</span>
                    <span className="text-[12.5px] text-muted-foreground">{option.hint}</span>
                  </span>
                </Button>
              );
            })}
          </div>
        </div>
      </div>

      <FormError>{error}</FormError>

      {aiEnabled ? (
        <OnboardingNav
          back={<SignOutButton variant="outline" size="lg" />}
          nextHref={`/onboarding/transcripts?visibility=${defaultVisibility}`}
          nextLabel="Continue"
        />
      ) : (
        <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
          <SignOutButton variant="outline" size="lg" />
          <div className="flex-1" />
          <Button size="lg" disabled={isSaving} onClick={finishWithoutAi}>
            {isSaving ? "Saving…" : "Finish setup"}
          </Button>
        </div>
      )}
    </div>
  );
}
