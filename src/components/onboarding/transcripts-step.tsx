"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { completeOnboarding } from "@/app/onboarding/actions";
import { OnboardingBackLink } from "@/components/onboarding/onboarding-nav";
import { FormError } from "@/components/form/form-error";
import { Button } from "@/components/ui/button";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";

const PERKS = [
  "A transcript you can search and click",
  "Chapters and timestamps, generated for you",
  "A suggested title you can take or leave",
];

export function OnboardingTranscriptsStep() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();

  function finish(transcriptsEnabled: boolean) {
    setError(null);
    const defaultVisibility = useOnboardingStore.getState().defaultPrivacy;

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
            Transcribe new recordings?
          </h1>
          <span className="text-sm leading-[1.6] text-muted-foreground text-wrap-pretty">
            Noom can generate the transcript, chapters, and a suggested title after each upload.
          </span>
        </div>

        <div className="flex flex-col gap-3 rounded-[22px] bg-primary-soft p-4.5">
          <div className="flex items-center gap-3">
            <div className="flex size-8.5 flex-none items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="size-4" strokeWidth={2.25} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[14.5px] font-extrabold">AI transcript default</span>
              <span className="text-[12.5px] text-muted-foreground">
                You can still change this per recording.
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

        <FormError>{error}</FormError>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
        <OnboardingBackLink href="/onboarding/workspace" />
        <div className="flex-1" />
        <Button variant="ghost" size="lg" disabled={isSaving} onClick={() => finish(false)}>
          Keep it off
        </Button>
        <Button size="lg" disabled={isSaving} onClick={() => finish(true)}>
          {isSaving ? "Saving…" : "Turn it on"}
        </Button>
      </div>
    </div>
  );
}
