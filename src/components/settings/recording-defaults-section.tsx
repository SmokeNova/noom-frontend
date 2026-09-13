"use client";

import { useState } from "react";
import { Link2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { meApi } from "@/lib/api/client";
import { useRecordingDefaultsStore } from "@/lib/stores/recording-defaults-store";
import { useAppDataInvalidation } from "@/lib/queries/use-app-data-invalidation";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

type DefaultVisibility = "private" | "link";

const VISIBILITY_OPTIONS = [
  {
    id: "private" as const,
    label: "Only me",
    hint: "New recordings stay private until you share them.",
    icon: Lock,
  },
  {
    id: "link" as const,
    label: "Anyone with the link",
    hint: "New recordings are ready to share immediately.",
    icon: Link2,
  },
];

export function RecordingDefaultsSection({ initialVisibility }: { initialVisibility: DefaultVisibility }) {
  const { me: invalidateMe } = useAppDataInvalidation();
  const micOn = useRecordingDefaultsStore((state) => state.micOn);
  const toggleMic = useRecordingDefaultsStore((state) => state.toggleMic);
  const [visibility, setVisibility] = useState(initialVisibility);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function updateVisibility(next: DefaultVisibility) {
    if (next === visibility || saving) return;
    const previous = visibility;
    setVisibility(next);
    setSaving(true);
    setError(null);

    try {
      await meApi.updatePreferences({ defaultVisibility: next });
      await invalidateMe();
      notify.success(
        next === "private"
          ? "New recordings will be private."
          : "New recordings can be viewed by anyone with the link.",
        { id: "settings-recording-visibility" },
      );
    } catch {
      setVisibility(previous);
      setError("Couldn't save that. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="flex flex-col gap-4.5 rounded-3xl border border-border p-5.5">
      <div className="flex flex-col gap-1">
        <h2 className="text-[17px] font-extrabold tracking-tight">Recording defaults</h2>
        <p className="text-[13.5px] text-muted-foreground">
          Start each capture with the choices you use most.
        </p>
      </div>

      <div className="flex items-center justify-between gap-5 rounded-2xl bg-muted p-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-bold">Microphone on by default</span>
          <span className="text-[12.5px] text-muted-foreground">
            This setting applies only to this device.
          </span>
        </div>
        <Switch
          checked={micOn}
          aria-label="Microphone on by default"
          onCheckedChange={(next) => {
            toggleMic();
            notify.success(
              next
                ? "Microphone default turned on."
                : "Microphone default turned off.",
              {
                description: "This applies on this device.",
                id: "settings-microphone-default",
              },
            );
          }}
        />
      </div>

      <div className="flex flex-col gap-2.5">
        <span className="font-mono text-[10.5px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
          New recording visibility
        </span>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {VISIBILITY_OPTIONS.map((option) => {
            const Icon = option.icon;
            const active = visibility === option.id;
            return (
              <Button
                key={option.id}
                variant="outline"
                disabled={saving}
                aria-pressed={active}
                onClick={() => void updateVisibility(option.id)}
                className={cn(
                  "h-auto items-start justify-start gap-3 rounded-[20px] border-2 p-4 text-left whitespace-normal",
                  active ? "border-primary bg-primary-soft hover:bg-primary-soft" : "border-border",
                )}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl",
                    active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                  )}
                >
                  <Icon className="size-4" strokeWidth={2.25} />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-bold">{option.label}</span>
                  <span className="text-[12px] leading-relaxed font-medium text-muted-foreground">
                    {option.hint}
                  </span>
                </span>
              </Button>
            );
          })}
        </div>
      </div>

      {error && <p className="text-[12.5px] font-semibold text-destructive">{error}</p>}
    </section>
  );
}
