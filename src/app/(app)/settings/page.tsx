"use client";

import { useTheme } from "next-themes";
import { Sparkles } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PRIMARY_PRESETS, useThemeStore } from "@/lib/stores/theme-store";
import { useIntegrationsStore } from "@/lib/stores/integrations-store";
import { useRecordingDefaultsStore } from "@/lib/stores/recording-defaults-store";
import { useIsClient } from "@/hooks/use-is-client";

const THEME_TILES = [
  { id: "light", label: "Light", bg: "#ffffff", line: "#e6e6ee" },
  { id: "dark", label: "Dark", bg: "#131318", line: "#2b2b36" },
] as const;

const PUTER_EMAIL = "maya@puter.com";

const TOGGLES = [
  {
    key: "micOn" as const,
    label: "Microphone on by default",
    hint: "Pre-selected when you open New recording.",
  },
  {
    key: "autoTranscript" as const,
    label: "Auto-generate transcript",
    hint: "Chapters and timestamps included.",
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

export default function SettingsPage() {
  const { resolvedTheme, setTheme } = useTheme();
  const primaryColor = useThemeStore((s) => s.primaryColor);
  const setPrimaryColor = useThemeStore((s) => s.setPrimaryColor);
  const puterConnected = useIntegrationsStore((s) => s.puterConnected);
  const setPuterConnected = useIntegrationsStore((s) => s.setPuterConnected);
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

      <SettingsSection title="AI transcripts">
        <div className="flex items-start justify-between gap-4">
          <span className="text-[13.5px] text-muted-foreground">
            Powered by your own Puter account.
          </span>
          <span
            className={cn(
              "flex-none rounded-full px-3 py-1.5 text-xs font-bold",
              puterConnected ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground"
            )}
          >
            {puterConnected ? "Connected" : "Not connected"}
          </span>
        </div>
        <div
          className={cn(
            "flex flex-wrap items-center gap-3.5 rounded-[20px] p-4",
            puterConnected ? "bg-primary-soft" : "bg-muted"
          )}
        >
          <div className="flex size-10 flex-none items-center justify-center rounded-[14px] bg-primary text-primary-foreground">
            <Sparkles className="size-4.5" strokeWidth={2.25} />
          </div>
          <div className="flex min-w-0 flex-1 basis-50 flex-col gap-0.5">
            <span className="text-[14.5px] font-bold">
              {puterConnected ? "Puter account connected" : "Connect your Puter account"}
            </span>
            <span className="text-[12.5px] text-wrap-pretty text-muted-foreground">
              {puterConnected
                ? `${PUTER_EMAIL} · transcripts and chapters are on.`
                : "Free account. Without it, transcripts and chapters stay off."}
            </span>
          </div>
          <Button
            variant={puterConnected ? "outline" : "default"}
            className="flex-none"
            onClick={() => setPuterConnected(!puterConnected)}
          >
            {puterConnected ? "Disconnect" : "Connect"}
          </Button>
        </div>
        <span className="text-[12.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
          Recording, sharing and permissions never need Puter. Only transcripts, timestamps and
          auto chapters do.
        </span>
      </SettingsSection>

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
