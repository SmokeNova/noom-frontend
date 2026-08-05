"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { QuotaMeter } from "@/components/ui/quota-meter";
import { meApi } from "@/lib/api/client";
import { cn } from "@/lib/utils";

/**
 * The AI section of Settings, and what replaced "Connect your Puter account".
 *
 * The plan's §12 ran the model in the browser on the *user's* Puter credits, so
 * this panel used to be a connection: an account to link, a status badge, and a
 * caveat that AI features stayed off until you linked it. Generation moved to
 * the API with the project's own key, which deleted the question entirely —
 * there is nothing to connect, and no credentials of the user's involved. What
 * is left is a preference: should new recordings get a transcript on their own?
 *
 * **The whole section is absent when `aiEnabled` is false.** A deployment with
 * no provider key is a supported configuration, and a switch for something that
 * cannot happen is worse than no switch — it promises a feature and then does
 * nothing.
 */
export function AiTranscriptsSection({
  aiEnabled,
  initialEnabled,
  quota,
}: {
  aiEnabled: boolean;
  initialEnabled: boolean;
  /** Generations spent and the cap. */
  quota: { used: number; total: number };
}) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!aiEnabled) return null;

  async function toggle(next: boolean) {
    // Optimistic, and rolled back on failure. A switch that waits for a round
    // trip before it moves reads as a switch that did not register the click.
    setEnabled(next);
    setSaving(true);
    setError(null);

    try {
      await meApi.updatePreferences({ transcriptsEnabled: next });
      // The preference is read server-side by the record flow, so the layout's
      // copy of `/me` has to be re-fetched rather than left one save behind.
      router.refresh();
    } catch {
      setEnabled(!next);
      setError("Couldn't save that. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4.5 rounded-3xl border border-border p-5.5">
      <div className="flex flex-col gap-1">
        <span className="text-[17px] font-extrabold tracking-tight">AI transcripts</span>
        <span className="text-[13.5px] text-muted-foreground">
          Searchable transcripts, chapters and a suggested title.
        </span>
      </div>

      <div
        className={cn(
          "flex flex-wrap items-center gap-3.5 rounded-[20px] p-4",
          enabled ? "bg-primary-soft" : "bg-muted",
        )}
      >
        <div className="flex size-10 flex-none items-center justify-center rounded-[14px] bg-primary text-primary-foreground">
          <Sparkles className="size-4.5" strokeWidth={2.25} />
        </div>
        <div className="flex min-w-0 flex-1 basis-50 flex-col gap-0.5">
          <span className="text-[14.5px] font-bold">Transcribe new recordings</span>
          <span className="text-[12.5px] text-wrap-pretty text-muted-foreground">
            {enabled
              ? "Every recording you save gets a transcript automatically."
              : "Off — you can still generate one per video from its page."}
          </span>
        </div>
        <Switch
          checked={enabled}
          disabled={saving}
          aria-label="Transcribe new recordings"
          onCheckedChange={(next) => void toggle(next)}
        />
      </div>

      {error && <span className="text-[12.5px] font-semibold text-destructive">{error}</span>}

      {/*
        Shown whether or not the switch is on, because the allowance is spent by
        generating one *by hand* too — someone who turned the preference off has
        not opted out of the count.
      */}
      <QuotaMeter
        label="Transcripts used"
        used={quota.used}
        total={quota.total}
        hint="Each generation counts once. Deleting a transcript or its recording doesn't give it back."
        tone="plain"
      />

      <span className="text-[12.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
        Transcription runs from the audio your browser extracts — the recording itself never passes
        through the API. Recording, sharing and comments never touch AI at all.
      </span>
    </div>
  );
}
