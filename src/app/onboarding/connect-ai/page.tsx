"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIntegrationsStore } from "@/lib/stores/integrations-store";

const PERKS = [
  "Transcripts you can search and click",
  "Chapters and timestamps, generated for you",
  "Runs on your account — we never see the bill",
];

export default function OnboardingConnectAiPage() {
  const router = useRouter();
  const setPuterConnected = useIntegrationsStore((s) => s.setPuterConnected);

  function finish(connected: boolean) {
    setPuterConnected(connected);
    router.push("/library");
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
      </div>

      <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
        <Button variant="outline" size="lg" nativeButton={false} render={<Link href="/onboarding/workspace" />}>
          Back
        </Button>
        <div className="flex-1" />
        <Button variant="ghost" size="lg" onClick={() => finish(false)}>
          Skip for now
        </Button>
        <Button size="lg" onClick={() => finish(true)}>
          Connect Puter
        </Button>
      </div>
    </div>
  );
}
