"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NewRecordingDialog } from "@/components/recorder/new-recording-dialog";
import { formatClock } from "@/lib/mock-data";
import { useRecorderStore } from "@/lib/stores/recorder-store";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(1)} ${units[i]}`;
}

export default function RecordProcessingPage() {
  const router = useRouter();
  const recordedBlob = useRecorderStore((s) => s.recordedBlob);
  const recordedMimeType = useRecorderStore((s) => s.recordedMimeType);
  const recordedDurationMs = useRecorderStore((s) => s.recordedDurationMs);
  const draftTitle = useRecorderStore((s) => s.draftTitle);
  const setDraftTitle = useRecorderStore((s) => s.setDraftTitle);

  const [recordAgainOpen, setRecordAgainOpen] = useState(false);

  const checkedArrival = useRef(false);
  useEffect(() => {
    if (checkedArrival.current) return;
    checkedArrival.current = true;
    if (!useRecorderStore.getState().recordedBlob) router.replace("/library");
  }, [router]);

  // Deliberately not a `useMemo` + separate revoke-on-cleanup effect: under React's
  // (App Router default) Strict Mode, effects mount -> cleanup -> re-mount once in dev
  // without the memo recomputing, so that split would revoke the one and only URL the
  // memo ever produces before the "real" mount ever uses it - a black video and a dead
  // download link that still reproduces outside Strict Mode too on any real remount.
  // Creating and revoking the URL as a pair inside one effect keeps them in lockstep.
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!recordedBlob) return;
    const url = URL.createObjectURL(recordedBlob);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- see note above
    setVideoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [recordedBlob]);

  function handleDownload() {
    if (!videoUrl) return;
    const ext = recordedMimeType?.includes("mp4") ? "mp4" : "webm";
    const a = document.createElement("a");
    a.href = videoUrl;
    a.download = `${(draftTitle || "recording").trim() || "recording"}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  if (!recordedBlob) return null;

  return (
    <div className="flex min-h-dvh items-start justify-center px-4 py-8 sm:items-center sm:py-10">
      <div className="flex w-full max-w-[620px] flex-col gap-5.5 rounded-3xl border border-border bg-card p-6 sm:p-7.5">
        <div className="flex flex-col gap-0.5">
          <span className="text-[20px] font-extrabold tracking-tight">Recording ready</span>
          <span className="text-[13px] text-muted-foreground">
            This is a local preview only — nothing has been uploaded or saved yet.
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-black">
          {videoUrl && <video src={videoUrl} controls className="aspect-video w-full" />}
        </div>

        <Input
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          aria-label="Recording title"
          className="h-10 rounded-full bg-background px-3.5 text-sm font-bold"
          placeholder="Untitled recording"
        />

        <div className="flex items-center gap-4 font-mono text-[12.5px] text-muted-foreground">
          <span>{formatClock(Math.round(recordedDurationMs / 1000))}</span>
          <span>·</span>
          <span>{formatBytes(recordedBlob.size)}</span>
          <span>·</span>
          <span>{recordedMimeType?.includes("mp4") ? "MP4" : "WebM"}</span>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Button size="lg" className="flex-1 gap-2" onClick={handleDownload}>
            <Download className="size-4" strokeWidth={2.25} />
            Download recording
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="flex-1 gap-2"
            onClick={() => setRecordAgainOpen(true)}
          >
            <RotateCcw className="size-4" strokeWidth={2.25} />
            Record again
          </Button>
        </div>
      </div>

      <NewRecordingDialog open={recordAgainOpen} onOpenChange={setRecordAgainOpen} />
    </div>
  );
}
