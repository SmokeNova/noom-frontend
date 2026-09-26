"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { completeOnboarding } from "@/app/onboarding/actions";
import { OnboardingBackLink } from "@/components/onboarding/onboarding-nav";
import { TranscriptPrivacyNote } from "@/components/transcript-privacy-note";
import { FormError } from "@/components/form/form-error";
import { Button } from "@/components/ui/button";
import type { OnboardingVisibility } from "@/lib/onboarding";

const PERKS = [
  "Search and click through the transcript",
  "Jump between generated chapters",
  "Review a suggested title",
];

export function OnboardingTranscriptsStep({
  defaultVisibility,
}: {
  defaultVisibility: OnboardingVisibility;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();

  function finish(transcriptsEnabled: boolean) {
    setError(null);

    startSaving(async () => {
      const result = await completeOnboarding({ defaultVisibility, transcriptsEnabled });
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
            Create transcripts automatically?
          </h1>
          <span className="text-sm leading-[1.6] text-muted-foreground text-wrap-pretty">
            Automatically create a transcript, chapters, and a suggested title for each new recording.
          </span>
        </div>

        <div className="flex flex-col gap-3 rounded-[22px] bg-primary-soft p-4.5">
          <div className="flex items-center gap-3">
            <div className="flex size-8.5 flex-none items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="size-4" strokeWidth={2.25} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[14.5px] font-extrabold">Automatic transcripts</span>
              <span className="text-[12.5px] text-muted-foreground">
                Change this for individual recordings at any time.
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            {PERKS.map((perk) => (
              <div key={perk} className="flex items-center gap-2.5">
                <span className="size-1.5 flex-none rounded-full bg-primary" />
                <span className="text-[13px] font-semibold">{perk}</span>
              </div>
            ))}
          </div>
        </div>

        <TranscriptPrivacyNote />

        <FormError>{error}</FormError>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
        <OnboardingBackLink href={`/onboarding/workspace?visibility=${defaultVisibility}`} />
        <div className="flex-1" />
        <Button variant="ghost" size="lg" disabled={isSaving} onClick={() => finish(false)}>
          Not now
        </Button>
        <Button size="lg" disabled={isSaving} onClick={() => finish(true)}>
          {isSaving ? "Saving…" : "Create transcripts automatically"}
        </Button>
      </div>
    </div>
  );
}
