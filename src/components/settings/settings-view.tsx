"use client";

import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useIsClient } from "@/hooks/use-is-client";
import { AccountSection } from "./account-section";
import { AiTranscriptsSection } from "./ai-transcripts-section";
import { RecordingDefaultsSection } from "./recording-defaults-section";

const THEME_TILES = [
  { id: "light", label: "Light", bg: "#ffffff", line: "#e6e6ee" },
  { id: "dark", label: "Dark", bg: "#131318", line: "#2b2b36" },
] as const;

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4.5 rounded-3xl border border-border p-5.5">
      <h2 className="text-[17px] font-extrabold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export function SettingsView({
  account,
  aiEnabled,
  transcriptsEnabled,
  defaultVisibility,
  transcriptQuota,
}: {
  account: { email: string; displayName: string; avatarUrl: string | null };
  aiEnabled: boolean;
  transcriptsEnabled: boolean;
  defaultVisibility: "private" | "link";
  transcriptQuota: { used: number; total: number };
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useIsClient();

  return (
    <div className="mx-auto flex w-full max-w-[840px] flex-col gap-6 px-5 py-7 sm:px-8 sm:py-9">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[30px] leading-tight font-extrabold tracking-tight sm:text-[34px]">Settings</h1>
        <span className="text-sm font-medium text-muted-foreground">
          Your account, appearance, and defaults.
        </span>
      </div>

      <AccountSection {...account} />

      <SettingsSection title="Appearance">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {THEME_TILES.map((tile) => {
            const active = mounted && resolvedTheme === tile.id;
            return (
              <Button
                key={tile.id}
                variant="outline"
                aria-pressed={active}
                onClick={() => setTheme(tile.id)}
                className={cn(
                  "h-auto flex-col items-stretch justify-start gap-3 rounded-[20px] border-2 p-3.5 text-left whitespace-normal",
                  active ? "border-primary" : "border-border",
                )}
              >
                <div
                  className="flex h-18.5 gap-2 rounded-[14px] border p-2.5"
                  style={{ background: tile.bg, borderColor: tile.line }}
                >
                  <div className="w-6.5 rounded-[7px]" style={{ background: tile.line }} />
                  <div className="flex flex-1 flex-col justify-center gap-1.5">
                    <div className="h-2.25 w-[62%] rounded-full bg-primary" />
                    <div className="h-2.25 rounded-full" style={{ background: tile.line }} />
                    <div className="h-2.25 w-[78%] rounded-full" style={{ background: tile.line }} />
                  </div>
                </div>
                <span className="text-sm font-bold">{tile.label}</span>
              </Button>
            );
          })}
        </div>
      </SettingsSection>

      <RecordingDefaultsSection initialVisibility={defaultVisibility} />
      <AiTranscriptsSection
        aiEnabled={aiEnabled}
        initialEnabled={transcriptsEnabled}
        quota={transcriptQuota}
      />
    </div>
  );
}
