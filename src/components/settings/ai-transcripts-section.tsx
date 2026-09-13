"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { QuotaMeter } from "@/components/ui/quota-meter";
import { meApi } from "@/lib/api/client";
import { useAppDataInvalidation } from "@/lib/queries/use-app-data-invalidation";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";

export function AiTranscriptsSection({
  aiEnabled,
  initialEnabled,
  quota,
}: {
  aiEnabled: boolean;
  initialEnabled: boolean;
  quota: { used: number; total: number };
}) {
  const { me: invalidateMe } = useAppDataInvalidation();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function toggle(next: boolean) {
    setEnabled(next);
    setSaving(true);
    setError(null);

    try {
      await meApi.updatePreferences({ transcriptsEnabled: next });
      await invalidateMe();
      notify.success(
        next
          ? "Automatic transcripts turned on."
          : "Automatic transcripts turned off.",
        { id: "settings-automatic-transcripts" },
      );
    } catch {
      setEnabled(!next);
      setError("Couldn't save that. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="flex flex-col gap-4.5 rounded-3xl border border-border p-5.5">
      <div className="flex flex-col gap-1">
        <h2 className="text-[17px] font-extrabold tracking-tight">Automatic transcripts</h2>
        <p className="text-[13.5px] text-muted-foreground">
          Searchable transcripts, chapters and a suggested title.
        </p>
      </div>

      {!aiEnabled && (
        <p className="rounded-2xl bg-muted px-4 py-3 text-[12.5px] text-muted-foreground">
          Automatic transcripts are unavailable right now. Your preference will be saved.
        </p>
      )}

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
              : "Off — generate a transcript manually from any recording page."}
          </span>
        </div>
        <Switch
          checked={enabled}
          disabled={saving}
          aria-label="Transcribe new recordings"
          onCheckedChange={(next) => void toggle(next)}
        />
      </div>

      {error && <p className="text-[12.5px] font-semibold text-destructive">{error}</p>}

      <QuotaMeter
        label="Transcripts used"
        used={quota.used}
        total={quota.total}
        hint="Each successful generation counts once. Regenerating a transcript counts again."
        tone="plain"
      />

      <p className="text-[12.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
        When you generate a transcript, Noom sends only the recording&apos;s audio to Google Gemini for
        processing.
      </p>
    </section>
  );
}
