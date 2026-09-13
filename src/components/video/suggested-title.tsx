"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { transcriptsApi } from "@/lib/api/client";
import { messageOf, toastError } from "@/lib/toast";

/**
 * §12.3's "the owner accepts it with one click — never silently overwrite
 * something the user typed".
 *
 * A banner rather than a dialog, because the answer is genuinely optional: a
 * suggestion nobody acts on should cost a glance, not a dismissal. Both buttons
 * clear the suggestion server-side, so "no thanks" means it does not come back
 * on the next page load — a suggestion that reappears is one the user has to
 * decline forever.
 */
export function SuggestedTitle({
  videoId,
  suggestion,
  currentTitle,
  onApplied,
}: {
  videoId: string;
  suggestion: string;
  currentTitle: string;
  onApplied?: (title: string) => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  /**
   * A suggestion identical to the title is not worth a banner. The API clears
   * it either way once a decision is made; this just avoids asking a question
   * whose two answers do the same thing.
   */
  if (dismissed || suggestion.trim() === currentTitle.trim()) return null;

  async function decide(accept: boolean) {
    setBusy(true);
    try {
      const result = await transcriptsApi.applyTitle(videoId, accept);
      if (accept) onApplied?.(result.title);
      setDismissed(true);
      router.refresh();
    } catch (error) {
      // Nothing is lost by a failure here — the suggestion is still on the row,
      // so the banner comes back on the next load and the choice is still open.
      // It still gets said out loud: a button that visibly did nothing is how a
      // working app comes across as a broken one.
      toastError(
        accept
          ? "Couldn’t apply that title."
          : "Couldn’t dismiss that suggestion.",
        messageOf(
          error,
          "The change wasn’t saved. The suggestion is still here — try again.",
        ),
      );
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-primary-soft px-4 py-3">
      <Sparkles className="size-4 flex-none text-primary" strokeWidth={2.25} />
      <div className="flex min-w-0 flex-1 basis-50 flex-col gap-0.5">
        <span className="text-[11.5px] font-bold tracking-wide text-primary uppercase">
          Suggested title
        </span>
        <span className="truncate text-[14px] font-bold">{suggestion}</span>
      </div>
      <div className="flex flex-none items-center gap-1.5">
        <Button size="sm" disabled={busy} onClick={() => void decide(true)}>
          Use it
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-label="Dismiss suggested title"
          disabled={busy}
          onClick={() => void decide(false)}
          className="size-8 rounded-full p-0"
        >
          <X className="size-4" strokeWidth={2.25} />
        </Button>
      </div>
    </div>
  );
}
