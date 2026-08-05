"use client";

import { useState } from "react";
import { Loader2, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuotaMeter } from "@/components/ui/quota-meter";
import { plural } from "@/lib/format";
import { TranscriptList } from "./transcript-list";
import {
  useDeleteTranscript,
  useGenerateTranscript,
  useTranscript,
} from "@/lib/transcripts/use-transcript";
import {
  isRetryable,
  toTranscriptLines,
  transcriptErrorMessage,
} from "@/lib/transcripts/transcript-status";
import { ApiError } from "@/lib/api/client";
import { ExtractAudioError } from "@/lib/media/extract-audio";
import type { Video } from "@/lib/types";

const STAGE_LABEL: Record<string, string> = {
  downloading: "Fetching the recording…",
  extracting: "Preparing the audio…",
  uploading: "Sending it off…",
};

/**
 * The owner's transcript panel: the four states a transcript can be in, and the
 * one button that moves between them.
 *
 * Everything the model produces lands together — segments, chapters, the
 * summary and a suggested title — so this panel and `ChaptersPanel` next door
 * read one query rather than two.
 *
 * The generate path costs the user a **download of their own recording**, and
 * the copy says so. That is not an oversight in the design: audio extraction
 * needs the media, the browser is where mediabunny lives, and a server-side
 * extraction would mean pulling ~95 MB through a 512 MB instance on a bucket
 * with a finite egress budget. Recording with transcripts switched on avoids it
 * entirely — the audio is extracted from the copy already in the tab.
 */
export function TranscriptPanel({
  video,
  aiEnabled,
  quota,
  activeT,
  onSeek,
}: {
  video: Video;
  aiEnabled: boolean;
  /** Generations spent and the cap, from `GET /me`. */
  quota: { used: number; total: number };
  activeT: number;
  onSeek: (t: number) => void;
}) {
  const [stage, setStage] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<"regenerate" | "delete" | null>(null);

  const { data, isPending } = useTranscript(video.id, video.status === "ready");
  const generate = useGenerateTranscript(video.id);
  const remove = useDeleteTranscript(video.id);

  const status = data?.status ?? video.transcriptStatus ?? "none";
  const busy = generate.isPending || remove.isPending;
  const remaining = Math.max(0, quota.total - quota.used);

  function run() {
    setLocalError(null);
    generate.mutate(
      {
        source: video.playbackUrl ?? "",
        onProgress: (next) => setStage(next),
      },
      {
        onSettled: () => setStage(null),
        onError: (error) => setLocalError(messageFor(error)),
      },
    );
  }

  if (!aiEnabled) {
    return (
      <Empty text="Transcripts aren't switched on for this deployment." />
    );
  }

  if (video.status !== "ready") {
    return <Empty text="A transcript can be made once the recording has finished uploading." />;
  }

  if (video.hasAudio === false) {
    return <Empty text="This recording has no audio, so there's nothing to transcribe." />;
  }

  if (busy || status === "generating") {
    return (
      <div className="flex flex-col items-center gap-2.5 px-4 py-10 text-center">
        <Loader2 className="size-5 animate-spin text-primary" strokeWidth={2.5} />
        <span className="text-[13.5px] font-bold">
          {stage ? STAGE_LABEL[stage] : "Writing the transcript…"}
        </span>
        <span className="max-w-[34ch] text-wrap-pretty text-[12.5px] text-muted-foreground">
          {stage === "downloading"
            ? "Your browser needs the recording to pull the audio out of it."
            : "This usually takes a few seconds. You can leave this page — it keeps going."}
        </span>
      </div>
    );
  }

  if (status === "ready" && data?.transcript) {
    const lines = toTranscriptLines(data.transcript.segments);
    return (
      <div className="flex flex-col gap-2">
        <TranscriptList lines={lines} activeT={activeT} onSeek={onSeek} />
        <div className="flex items-center justify-between gap-2 border-t border-border px-1 pt-2.5">
          <span className="font-mono text-[10.5px] text-muted-foreground">
            {plural(lines.length, "line")}
          </span>
          <div className="flex items-center gap-1">
            {/*
              Both of these spend or destroy something the user cannot get
              back, so both confirm. Regenerating costs another of the ten;
              deleting does not return the one already spent.
            */}
            <Button
              variant="ghost"
              size="sm"
              disabled={remaining === 0}
              title={
                remaining === 0
                  ? "You've used all your transcripts."
                  : `Regenerating uses another of your ${quota.total}.`
              }
              className="h-7 gap-1.5 rounded-full px-2.5 text-[12px] font-bold text-muted-foreground"
              onClick={() => setConfirm("regenerate")}
            >
              <Sparkles className="size-3.5" strokeWidth={2.25} />
              Regenerate
            </Button>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Delete transcript"
              className="size-7 rounded-full p-0 text-muted-foreground hover:text-destructive"
              onClick={() => setConfirm("delete")}
            >
              <Trash2 className="size-3.5" strokeWidth={2.25} />
            </Button>
          </div>
        </div>

        {confirm && (
          <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-muted/40 p-3">
            <span className="text-wrap-pretty text-[12.5px] font-semibold">
              {confirm === "regenerate"
                ? `Regenerate this transcript? It uses one of your ${quota.total} — you have ${plural(remaining, "left", "left")}.`
                : "Delete this transcript? The one it used doesn't come back."}
            </span>
            <div className="flex gap-1.5">
              <Button
                size="sm"
                variant={confirm === "delete" ? "destructive" : "default"}
                className="h-7 rounded-full px-3 text-[12px]"
                onClick={() => {
                  if (confirm === "regenerate") run();
                  else remove.mutate();
                  setConfirm(null);
                }}
              >
                {confirm === "regenerate" ? "Regenerate" : "Delete"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 rounded-full px-3 text-[12px]"
                onClick={() => setConfirm(null)}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const failed = status === "failed";
  const errorCode = localError ? null : (data?.error ?? video.transcriptError ?? null);
  const message = localError ?? (failed ? transcriptErrorMessage(errorCode) : null);
  const canRetry = !localError && failed ? isRetryable(errorCode) : true;

  /**
   * Out of generations, and this is the one state that is not about *this*
   * video at all. Saying so plainly beats a Generate button that answers 403 —
   * and there is nothing to retry, so no button is offered.
   */
  if (remaining === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-9 text-center">
        <div className="flex size-10 items-center justify-center rounded-[14px] bg-muted text-muted-foreground">
          <Sparkles className="size-4.5" strokeWidth={2.25} />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[14px] font-bold">No transcripts left</span>
          <span className="max-w-[36ch] text-wrap-pretty text-[12.5px] text-muted-foreground">
            You&apos;ve used all {quota.total} on this account. Deleting a recording doesn&apos;t
            give one back — the transcript was already generated.
          </span>
        </div>
        <QuotaMeter
          label="Transcripts"
          used={quota.used}
          total={quota.total}
          tone="plain"
          className="w-full max-w-[240px]"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 px-4 py-9 text-center">
      <div className="flex size-10 items-center justify-center rounded-[14px] bg-primary-soft text-primary">
        <Sparkles className="size-4.5" strokeWidth={2.25} />
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-[14px] font-bold">
          {failed ? "That didn't work" : "No transcript yet"}
        </span>
        <span className="max-w-[36ch] text-wrap-pretty text-[12.5px] text-muted-foreground">
          {message ??
            "Generate one to get a searchable transcript, chapters and a suggested title."}
        </span>
      </div>
      {canRetry && (
        <Button size="sm" onClick={run} disabled={isPending}>
          {failed ? "Try again" : "Generate transcript"}
        </Button>
      )}
      {canRetry && (
        <span className="max-w-[36ch] text-wrap-pretty text-[11.5px] text-muted-foreground">
          Your browser downloads the recording to pull the audio out. Turn transcripts on in
          Settings and new recordings do this on their own.
        </span>
      )}
      {/*
        The meter lives on the empty state rather than beside a finished
        transcript: this is the screen where the next click spends one, so it is
        the screen where the number matters.
      */}
      <QuotaMeter
        label="Transcripts"
        used={quota.used}
        total={quota.total}
        hint="Not refunded when you delete one."
        tone="plain"
        className="w-full max-w-[240px]"
      />
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="px-4 py-10 text-center text-wrap-pretty text-[13px] text-muted-foreground">
      {text}
    </div>
  );
}

function messageFor(error: unknown): string {
  if (error instanceof ExtractAudioError) {
    switch (error.reason) {
      case "no_audio":
        return "This recording has no audio track.";
      case "unsupported":
        return "This browser couldn't prepare the audio. Try Chrome or Edge.";
      case "too_large":
        return "This recording's audio is too large to send.";
      default:
        return "Couldn't prepare the audio from this recording.";
    }
  }
  if (error instanceof ApiError) return transcriptErrorMessage(error.code);
  return "Something went wrong. Try again.";
}
