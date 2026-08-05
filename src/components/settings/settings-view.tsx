"use client";

import { useTheme } from "next-themes";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PRIMARY_PRESETS, useThemeStore } from "@/lib/stores/theme-store";
import { useRecordingDefaultsStore } from "@/lib/stores/recording-defaults-store";
import { useIsClient } from "@/hooks/use-is-client";
import { AccountSection } from "./account-section";
import { AiTranscriptsSection } from "./ai-transcripts-section";

const THEME_TILES = [
  { id: "light", label: "Light", bg: "#ffffff", line: "#e6e6ee" },
  { id: "dark", label: "Dark", bg: "#131318", line: "#2b2b36" },
] as const;

/**
 * Two defaults, both genuinely per-device.
 *
 * "Auto-generate transcript" used to be a third, and it moved to
 * `AiTranscriptsSection` when transcripts became a server-side feature: it
 * decides what the API does with an upload, so it belongs on the profile row
 * rather than in this browser's `localStorage`. Leaving a local copy behind
 * would have been two switches for one setting, disagreeing the moment someone
 * signed in on a second machine.
 */
const TOGGLES = [
  {
    key: "micOn" as const,
    label: "Microphone on by default",
    hint: "Pre-selected when you open New recording.",
  },
  {
    key: "startPrivate" as const,
    label: "New videos start private",
    hint: "You share them manually.",
  },
];

function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4.5 rounded-3xl border border-border p-5.5">
      <div className="flex flex-col gap-1">
        <span className="text-[17px] font-extrabold tracking-tight">{title}</span>
        {description && (
          <span className="text-[13.5px] text-muted-foreground">{description}</span>
        )}
      </div>
      {children}
    </div>
  );
}

export function SettingsView({
  account,
  aiEnabled,
  transcriptsEnabled,
  transcriptQuota,
}: {
  /** Server-owned, unlike everything below it — see `AccountSection`. */
  account: { email: string; displayName: string; avatarUrl: string | null };
  aiEnabled: boolean;
  transcriptsEnabled: boolean;
  transcriptQuota: { used: number; total: number };
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const primaryColor = useThemeStore((s) => s.primaryColor);
  const setPrimaryColor = useThemeStore((s) => s.setPrimaryColor);
  const defaults = useRecordingDefaultsStore();
  const mounted = useIsClient();

  return (
    <div className="flex max-w-[780px] flex-col gap-6 px-5 py-6 sm:px-7.5 sm:py-7">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[30px] leading-tight font-extrabold tracking-tight sm:text-[34px]">
          Settings
        </h1>
        <span className="text-sm font-medium text-muted-foreground">
          Make it yours. Two clicks, no menus.
        </span>
      </div>

      {/*
        First, because it is the only card here that describes the *person*
        rather than this browser — and because it is what somebody opening
        Settings for the first time is most likely looking for.
      */}
      <AccountSection
        email={account.email}
        displayName={account.displayName}
        avatarUrl={account.avatarUrl}
      />

      <SettingsSection title="Appearance">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {THEME_TILES.map((tile) => {
            const active = mounted && resolvedTheme === tile.id;
            return (
              <Button
                key={tile.id}
                variant="outline"
                onClick={() => setTheme(tile.id)}
                className={cn(
                  "h-auto flex-col items-stretch justify-start gap-3 rounded-[20px] border-2 p-3.5 text-left whitespace-normal",
                  active ? "border-primary" : "border-border"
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

      <SettingsSection
        title="Primary color"
        description="Buttons, links, highlights and your share page."
      >
        <div className="flex flex-wrap items-center gap-3">
          {PRIMARY_PRESETS.map((preset) => {
            const active = mounted && primaryColor.toLowerCase() === preset.hex.toLowerCase();
            return (
              <Button
                key={preset.hex}
                variant="outline"
                onClick={() => setPrimaryColor(preset.hex)}
                className={cn(
                  "h-11.5 gap-2.5 rounded-full border-2 py-0 pr-4.5 pl-3",
                  active ? "border-current hover:bg-transparent" : "border-border"
                )}
                style={active ? { color: preset.hex, background: `${preset.hex}1c` } : undefined}
              >
                <span className="size-5.5 rounded-full" style={{ background: preset.hex }} />
                <span className="text-[13.5px] font-bold text-foreground">{preset.name}</span>
              </Button>
            );
          })}
          <label className="flex h-11.5 cursor-pointer items-center gap-2.5 rounded-full border-2 border-border py-0 pr-4.5 pl-3 text-[13.5px] font-bold">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="size-5.5 cursor-pointer rounded-full border-none bg-transparent p-0"
            />
            Custom
          </label>
        </div>
      </SettingsSection>

      <AiTranscriptsSection
        aiEnabled={aiEnabled}
        initialEnabled={transcriptsEnabled}
        quota={transcriptQuota}
      />

      <SettingsSection title="Recording defaults">
        <div className="flex flex-col">
          {TOGGLES.map((toggle, i) => (
            <div
              key={toggle.key}
              className={cn(
                "flex items-center justify-between gap-5 py-2.5",
                i > 0 && "border-t border-border"
              )}
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-bold">{toggle.label}</span>
                <span className="text-[12.5px] text-muted-foreground">{toggle.hint}</span>
              </div>
              <Switch
                checked={defaults[toggle.key]}
                onCheckedChange={() => defaults.toggle(toggle.key)}
              />
            </div>
          ))}
        </div>
      </SettingsSection>
    </div>
  );
}
