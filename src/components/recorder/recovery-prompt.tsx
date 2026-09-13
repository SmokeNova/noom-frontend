"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LifeBuoy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  findRecoverableRecording,
  removeSession,
  type RecoverableRecording,
} from "@/lib/recorder/opfs";
import { useRecorderStore } from "@/lib/stores/recorder-store";

/**
 * "Recover unsaved recording" (§6.5).
 *
 * Chunks are streamed to OPFS while recording, and an OPFS file outlives the tab
 * that wrote it — so a crash, a closed tab or a navigation away mid-take leaves
 * the recording sitting there intact. Without this it stays there and is swept
 * six hours later, and from the user's side a five-minute take simply vanished.
 *
 * Deliberately a dialog on arrival rather than a banner. It is a question with
 * two answers and a short shelf life, and burying it in the chrome would mean
 * most people never see it.
 */
export function RecoveryPrompt() {
  const router = useRouter();
  const [found, setFound] = useState<RecoverableRecording | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      // Skip the session this tab is mid-way through, if any — that one is not
      // lost, it is in progress.
      const active = useRecorderStore.getState().sessionId;
      const recording = await findRecoverableRecording(active ?? undefined);
      if (cancelled || !recording) return;
      setFound(recording);
      setOpen(true);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const recover = useCallback(() => {
    if (!found) return;
    const store = useRecorderStore.getState();

    /**
     * Hand it to the processing screen exactly as a just-finished take arrives:
     * `recordedBlob` plus a session id. A raw file gets remuxed there like any
     * other; a `.final` one is remuxed a second time, which is wasteful but
     * harmless and keeps recovery from needing a code path of its own.
    */
    store.setSessionId(found.sessionId);
    store.setDraftTitle("Untitled recording");
    store.setRecordedResult(found.file, found.file.type || "video/webm", 0);
    setOpen(false);
    router.push("/record/processing");
  }, [found, router]);

  const discard = useCallback(() => {
    if (found) void removeSession(found.sessionId);
    setOpen(false);
  }, [found]);

  if (!found) return null;

  const when = new Date(found.recordedAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (next ? setOpen(true) : discard())}
    >
      <DialogContent className="max-w-[440px] gap-0 rounded-3xl p-6">
        <DialogBody className="gap-5">
          <div className="flex items-start gap-3.5">
            <div className="flex size-11 flex-none items-center justify-center rounded-full bg-primary-soft text-primary">
              <LifeBuoy className="size-5" strokeWidth={2.25} />
            </div>
            <div className="flex flex-col gap-1 pt-1">
              <DialogTitle className="text-[19px] font-extrabold tracking-tight">
                Unsaved recording found
              </DialogTitle>
              <DialogDescription className="text-[13px]">
                A recording from {when} wasn&apos;t saved. Would you like to
                recover it?
              </DialogDescription>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-[18px] bg-muted p-3.5 font-mono text-[12px] text-muted-foreground">
            <span>{formatBytes(found.sizeBytes)}</span>
          </div>

          <div className="flex gap-2.5">
            <Button
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={discard}
            >
              Discard
            </Button>
            <Button size="lg" className="flex-1" onClick={recover}>
              Recover recording
            </Button>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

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
