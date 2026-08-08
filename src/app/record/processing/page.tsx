"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Download, FolderInput, RotateCcw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NewRecordingDialog } from "@/components/recorder/new-recording-dialog";
import { useRecordingFolders } from "@/components/recorder/recording-folders";
import { UploadProgress } from "@/components/recorder/upload-progress";
import { formatClock } from "@/lib/format";
import { useRecordingUpload } from "@/lib/recorder/use-recording-upload";
import { useRecorderStore } from "@/lib/stores/recorder-store";

/** `<Select>` values are strings; "no folder" is `null` on the wire. */
const UNSORTED = "root";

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
  const recordedDurationMs = useRecorderStore((s) => s.recordedDurationMs);
  const recordedMimeType = useRecorderStore((s) => s.recordedMimeType);
  const draftTitle = useRecorderStore((s) => s.draftTitle);
  const setDraftTitle = useRecorderStore((s) => s.setDraftTitle);
  const draftFolderId = useRecorderStore((s) => s.draftFolderId);
  const setDraftFolderId = useRecorderStore((s) => s.setDraftFolderId);

  /** Flattened depth-first by `/record`'s layout, so this reads in tree order. */
  const folders = useRecordingFolders();
  const folderItems = [
    { value: UNSORTED, label: "Unsorted" },
    ...folders.map((folder) => ({ value: folder.id, label: folder.name })),
  ];

  const [recordAgainOpen, setRecordAgainOpen] = useState(false);
  const {
    phase,
    transcriptRequested,
    finalized,
    previewUrl,
    posterUrl,
    progress,
    step,
    detail,
    error,
    uploaded,
    save,
    cancel,
    retry,
  } = useRecordingUpload();

  const checkedArrival = useRef(false);
  useEffect(() => {
    if (checkedArrival.current) return;
    checkedArrival.current = true;
    if (!useRecorderStore.getState().recordedBlob) router.replace("/library");
  }, [router]);

  /**
   * What the preview and the download are actually made of.
   *
   * Both are live while finalizing, when they are still the *raw* capture — so
   * this falls back to the recorder's own type rather than to a `video/webm`
   * literal. Safari records MP4, and hard-coding WebM there labels the format
   * row wrong and downloads correct bytes under a `.webm` name that some players
   * then refuse to open.
   */
  const effectiveMimeType = finalized?.mimeType ?? recordedMimeType ?? "video/webm";
  const isMp4 = effectiveMimeType.includes("mp4");

  function handleDownload() {
    if (!previewUrl) return;
    const ext = isMp4 ? "mp4" : "webm";
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = `${(draftTitle || "recording").trim() || "recording"}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  if (!recordedBlob) return null;

  const busy = phase === "finalizing" || phase === "uploading" || phase === "transcribing";
  /**
   * Past the point where the title and the folder are still the user's to
   * choose — the create request has gone, so changing either here would be a
   * lie. Finalizing is deliberately not in this set: the remux takes a few
   * seconds, and naming and filing the recording is exactly what there is to do
   * meanwhile.
   */
  const settled = phase === "uploading" || phase === "transcribing" || phase === "uploaded";
  const sizeBytes = finalized?.data.size ?? recordedBlob.size;
  /**
   * The recorder's wall clock stands in until the container has been read.
   * `finalized?.durationMs ?? 0` would show `0:00` for the few seconds the remux
   * takes, which reads as "the recording is empty" at exactly the moment the
   * user is deciding whether to keep it.
   */
  const durationMs = finalized?.durationMs || recordedDurationMs;

  return (
    <div className="flex min-h-dvh items-start justify-center px-4 py-8 sm:items-center sm:py-10">
      <div className="flex w-full max-w-[620px] flex-col gap-5.5 rounded-3xl border border-border bg-card p-6 sm:p-7.5">
        <div className="flex flex-col gap-0.5">
          <span className="text-[20px] font-extrabold tracking-tight">
            {phase === "uploaded" ? "Recording saved" : "Recording ready"}
          </span>
          <span className="text-wrap-pretty text-[13px] text-muted-foreground">
            {phase === "uploaded"
              ? transcriptRequested
                ? "It's in your library and the link is live. The transcript is being written — it'll appear on the video's page."
                : "It's in your library and the link is live."
              : phase === "transcribing"
                ? "Saved. Pulling the audio out for a transcript — you can leave whenever you like."
                : phase === "finalizing"
                  ? "Getting your recording ready — this takes a few seconds."
                  : "Give it a title, then save it to your library."}
          </span>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-black">
          {previewUrl && (
            <video
              src={previewUrl}
              poster={posterUrl ?? undefined}
              controls
              className="aspect-video w-full"
            />
          )}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Input
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            aria-label="Recording title"
            className="h-10 flex-1 rounded-full bg-background px-3.5 text-sm font-bold"
            placeholder="Untitled recording"
            // Editable while finalizing on purpose: the remux takes a few seconds
            // and naming the recording is exactly what there is to do meanwhile.
            disabled={settled}
          />

          {/*
            Filing, at the one moment the user is thinking about this recording.

            Until now the only route into a folder was to save, open the video's
            page, and use Move — three steps after the decision was already made,
            which is why recordings pile up in Unsorted. The destination is sent
            with `POST /videos`, so the recording is *created* in the folder
            rather than moved into it a request later.

            Hidden when the account has no folders: a picker whose only option is
            "Unsorted" is a control that cannot be used. The folders page is
            where they get made, and the sidebar links to it.
          */}
          {folders.length > 0 && (
            <Select
              items={folderItems}
              value={draftFolderId ?? UNSORTED}
              onValueChange={(next) =>
                setDraftFolderId(String(next) === UNSORTED ? null : String(next))
              }
              disabled={settled}
            >
              <SelectTrigger
                aria-label="Folder"
                className="h-10 w-full rounded-full bg-background px-3.5 text-[13px] font-semibold data-[size=default]:h-10 sm:w-[196px] sm:flex-none"
              >
                <FolderInput className="size-4 flex-none text-muted-foreground" strokeWidth={2.25} />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={UNSORTED}>Unsorted</SelectItem>
                {folders.map((folder) => (
                  <SelectItem
                    key={folder.id}
                    value={folder.id}
                    // Indented by depth, as the Move menu is, so a subfolder
                    // reads as being inside its parent rather than beside it.
                    style={{ paddingLeft: `${10 + (folder.depth - 1) * 14}px` }}
                  >
                    {folder.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-[12.5px] text-muted-foreground">
          <span>{formatClock(Math.round(durationMs / 1000))}</span>
          <span>·</span>
          <span>{formatBytes(sizeBytes)}</span>
          <span>·</span>
          <span>{isMp4 ? "MP4" : "WebM"}</span>
        </div>

        {(busy || phase === "uploaded") && (
          <UploadProgress step={step} progress={progress} detail={detail} />
        )}

        {phase === "ready" && detail && (
          <span className="text-wrap-pretty text-[12px] text-muted-foreground">{detail}</span>
        )}

        {error && (
          <div className="flex flex-col gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 p-3.5">
            <span className="text-wrap-pretty text-[12.5px] font-semibold text-destructive">
              {error}
            </span>
            <span className="text-[11.5px] text-muted-foreground">
              Your recording is still here — download it or try again.
            </span>
          </div>
        )}

        <div className="flex flex-col gap-2.5 sm:flex-row">
          {phase === "uploaded" && uploaded ? (
            <>
              <Button
                size="lg"
                className="flex-1 gap-2"
                nativeButton={false}
                render={<Link href={`/library/${uploaded.id}`} />}
              >
                <Check className="size-4" strokeWidth={2.25} />
                Open video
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
            </>
          ) : phase === "uploading" ? (
            <Button variant="outline" size="lg" className="flex-1" onClick={cancel}>
              Cancel upload
            </Button>
          ) : phase === "transcribing" ? (
            /*
              No cancel here, and nothing to wait for. The recording is saved by
              this point; the transcript is extra work on top of it, and the
              only honest affordance is a way out of the screen.
            */
            <Button
              variant="outline"
              size="lg"
              className="flex-1"
              nativeButton={false}
              render={<Link href="/library" />}
            >
              Go to library
            </Button>
          ) : (
            <>
              <Button
                size="lg"
                className="flex-1 gap-2"
                onClick={phase === "error" ? retry : save}
                disabled={phase === "finalizing"}
              >
                <Upload className="size-4" strokeWidth={2.25} />
                {phase === "error" ? "Try again" : "Save to library"}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="flex-1 gap-2"
                onClick={handleDownload}
                disabled={!previewUrl}
              >
                <Download className="size-4" strokeWidth={2.25} />
                Download
              </Button>
            </>
          )}
        </div>

        {phase !== "uploaded" && phase !== "uploading" && (
          <Button
            variant="ghost"
            size="sm"
            className="self-center text-[12.5px] text-muted-foreground"
            onClick={() => setRecordAgainOpen(true)}
          >
            Discard and record again
          </Button>
        )}
      </div>

      <NewRecordingDialog open={recordAgainOpen} onOpenChange={setRecordAgainOpen} />
    </div>
  );
}
