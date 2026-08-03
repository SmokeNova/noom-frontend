"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { completeOnboarding } from "@/app/onboarding/actions";
import { OnboardingBackLink } from "@/components/onboarding/onboarding-nav";
import { useOnboardingDefaults } from "@/components/onboarding/onboarding-defaults";
import { FormError } from "@/components/form/form-error";
import { Button } from "@/components/ui/button";
import { useIntegrationsStore } from "@/lib/stores/integrations-store";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";

const PERKS = [
  "Transcripts you can search and click",
  "Chapters and timestamps, generated for you",
  "Runs on your account — we never see the bill",
];

export default function OnboardingConnectAiPage() {
  const router = useRouter();
  const defaults = useOnboardingDefaults();
  const setPuterConnected = useIntegrationsStore((s) => s.setPuterConnected);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();

  /**
   * The last step is where all three steps are submitted. Onboarding is one
   * decision the user makes over three screens, so saving it screen by screen
   * would leave half-finished accounts behind every abandoned flow — and the
   * only state that outlives this page is the one the API stamps at the end.
   */
  function finish(connectPuter: boolean) {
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
      });

      if (!result.ok) {
        setError(result.message);
        return;
      }

      // Puter is a browser-side integration with nothing stored server-side yet
      // (§12), so this stays local — it is recorded only once the profile saved.
      setPuterConnected(connectPuter);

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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[26px] leading-tight font-extrabold tracking-tight sm:text-[27px]">
            Want transcripts too?
          </h1>
          <span className="text-sm leading-[1.6] text-muted-foreground text-wrap-pretty">
            Transcripts and auto chapters run on your own Puter account, so the AI is yours — not
            ours, not metered by us.
          </span>
        </div>

        <div className="flex flex-col gap-3 rounded-[22px] bg-primary-soft p-4.5">
          <div className="flex items-center gap-3">
            <div className="flex size-8.5 flex-none items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="size-4" strokeWidth={2.25} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[14.5px] font-extrabold">Connect Puter</span>
              <span className="text-[12.5px] text-muted-foreground">
                Free account. Takes about ten seconds.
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
          Totally optional. Skip it and everything else works exactly the same — you just
          won&apos;t get transcripts or chapters until you connect. You can do it later from
          Settings, no rush.
        </p>

        <FormError>{error}</FormError>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
        <OnboardingBackLink href="/onboarding/workspace" />
        <div className="flex-1" />
        <Button variant="ghost" size="lg" disabled={isSaving} onClick={() => finish(false)}>
          Skip for now
        </Button>
        <Button size="lg" disabled={isSaving} onClick={() => finish(true)}>
          {isSaving ? "Saving…" : "Connect Puter"}
        </Button>
      </div>
    </div>
  );
}
