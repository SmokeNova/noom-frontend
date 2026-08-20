"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { QuotaMeter } from "@/components/ui/quota-meter";
import { meApi } from "@/lib/api/client";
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
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function toggle(next: boolean) {
    setEnabled(next);
    setSaving(true);
    setError(null);

    try {
      await meApi.updatePreferences({ transcriptsEnabled: next });
      router.refresh();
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
        <h2 className="text-[17px] font-extrabold tracking-tight">AI transcripts</h2>
        <p className="text-[13.5px] text-muted-foreground">
          Searchable transcripts, chapters and a suggested title.
        </p>
      </div>

      {!aiEnabled && (
        <p className="rounded-2xl bg-muted px-4 py-3 text-[12.5px] text-muted-foreground">
          AI generation is not configured on this deployment yet. Your default is still saved for
          when it becomes available.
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

      {error && <p className="text-[12.5px] font-semibold text-destructive">{error}</p>}

      <QuotaMeter
        label="Transcripts used"
        used={quota.used}
        total={quota.total}
        hint="Each generation counts once. Deleting a transcript or its recording doesn't give it back."
        tone="plain"
      />

      <p className="text-[12.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
        Transcription uses only the audio your browser extracts. The recording itself never passes
        through the API, and sharing never invokes AI.
      </p>
    </section>
  );
}
