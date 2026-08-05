"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { completeOnboarding } from "@/app/onboarding/actions";
import { OnboardingBackLink } from "@/components/onboarding/onboarding-nav";
import { useOnboardingDefaults } from "@/components/onboarding/onboarding-defaults";
import { FormError } from "@/components/form/form-error";
import { Button } from "@/components/ui/button";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";

const PERKS = [
  "A transcript you can search and click",
  "Chapters and timestamps, generated for you",
  "A suggested title you can take or leave",
];

export function OnboardingTranscriptsStep({ aiEnabled }: { aiEnabled: boolean }) {
  const router = useRouter();
  const defaults = useOnboardingDefaults();
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();

  /**
   * The last step is where all three steps are submitted. Onboarding is one
   * decision the user makes over three screens, so saving it screen by screen
   * would leave half-finished accounts behind every abandoned flow — and the
   * only state that outlives this page is the one the API stamps at the end.
   */
  function finish(transcriptsEnabled: boolean) {
    setError(null);

    const state = useOnboardingStore.getState();
    const displayName = (state.name ?? defaults.name).trim();
    /**
     * The workspace suggestion is *not* folded in the way `defaults.name` is,
     * and the difference is what each default means. `defaults.name` is the
     * name already on the account, shown as the field's value; submitting it is
     * submitting what the user saw and kept. "Maya's workspace" is a
     * placeholder — grey, never a value — so submitting it would store a name
     * the user never typed, and would put it back the moment they cleared the
     * field on purpose. Left blank it stays blank; anything that needs a label
     * derives the same suggestion, from whatever the name is by then.
     */
    const workspaceName = state.workspaceName?.trim() || undefined;

    if (!displayName) {
      setError("Go back to the first step and add your name.");
      return;
    }

    startSaving(async () => {
      const result = await completeOnboarding({
        displayName,
        role: state.role,
        workspaceName,
        defaultVisibility: state.defaultPrivacy,
        /**
         * Sent even when the deployment has no AI provider, and `true` in that
         * case. The column is a *preference*, not a capability: storing "off"
         * because a key happened to be missing on the day someone signed up
         * would silently opt them out of a feature that arrives later.
         */
        transcriptsEnabled: aiEnabled ? transcriptsEnabled : true,
      });

      if (!result.ok) {
        setError(result.message);
        return;
      }

      /**
       * `refresh()` **before** `replace()`, and the order is load-bearing.
       * Calling it after starts a second navigation for the route being left,
       * which supersedes the one just requested — the profile saves and the
       * user sits on this screen looking at an unchanged page. Refreshing first
       * invalidates the router cache and the replace then lands on top of it.
       */
      router.refresh();
      router.replace("/library");
    });
  }

  /**
   * With no provider configured there is nothing to ask, so the step stops
   * being a question and becomes the last page of the flow. Showing the switch
   * anyway would be offering a choice that changes nothing.
   */
  if (!aiEnabled) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[26px] leading-tight font-extrabold tracking-tight sm:text-[27px]">
            That&apos;s everything
          </h1>
          <span className="text-sm leading-[1.6] text-muted-foreground text-wrap-pretty">
            Your workspace is ready. Hit New recording whenever you want to capture your screen.
          </span>
        </div>

        <FormError>{error}</FormError>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
          <OnboardingBackLink href="/onboarding/workspace" />
          <div className="flex-1" />
          <Button size="lg" disabled={isSaving} onClick={() => finish(true)}>
            {isSaving ? "Saving…" : "Go to my library"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[26px] leading-tight font-extrabold tracking-tight sm:text-[27px]">
            Want transcripts too?
          </h1>
          <span className="text-sm leading-[1.6] text-muted-foreground text-wrap-pretty">
            Every recording you save can be transcribed automatically. Nothing to set up and no
            account to connect — it runs on our side.
          </span>
        </div>

        <div className="flex flex-col gap-3 rounded-[22px] bg-primary-soft p-4.5">
          <div className="flex items-center gap-3">
            <div className="flex size-8.5 flex-none items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="size-4" strokeWidth={2.25} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[14.5px] font-extrabold">Transcribe automatically</span>
              <span className="text-[12.5px] text-muted-foreground">
                Adds a few seconds after each recording.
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

        <p className="text-[13.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
          Either way you can change your mind in Settings, and generate a transcript for any single
          recording from its own page.
        </p>

        <FormError>{error}</FormError>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
        <OnboardingBackLink href="/onboarding/workspace" />
        <div className="flex-1" />
        <Button variant="ghost" size="lg" disabled={isSaving} onClick={() => finish(false)}>
          Not now
        </Button>
        <Button size="lg" disabled={isSaving} onClick={() => finish(true)}>
          {isSaving ? "Saving…" : "Yes, transcribe them"}
        </Button>
      </div>
    </div>
  );
}
