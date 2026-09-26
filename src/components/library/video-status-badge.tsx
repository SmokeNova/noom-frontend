import { cn } from "@/lib/utils";
import type { VideoStatus } from "@/lib/types";

/**
 * Shown only when a video is *not* playable.
 *
 * A `ready` badge on every tile would be noise — the overwhelmingly common state
 * needs no label. These four are the ones that explain why a video does not
 * behave the way the user expects, which is the only thing a status badge is
 * good for.
 *
 * `failed` is deliberately visible rather than hidden: an upload that did not
 * make it is something the owner should be able to see and clear, not something
 * that quietly disappears and leaves them wondering where the recording went.
 */
const LABELS: Partial<Record<VideoStatus, { label: string; tone: string }>> = {
  draft: { label: "Not uploaded", tone: "bg-muted text-muted-foreground" },
  uploading: { label: "Uploading", tone: "bg-primary-soft text-primary" },
  processing: { label: "Processing", tone: "bg-primary-soft text-primary" },
  failed: { label: "Upload failed", tone: "bg-destructive/10 text-destructive" },
  deleted: { label: "Deleting", tone: "bg-muted text-muted-foreground" },
};

export function VideoStatusBadge({
  status,
  className,
}: {
  status?: VideoStatus;
  className?: string;
}) {
  const entry = status ? LABELS[status] : undefined;
  if (!entry) return null;

  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-[10.5px] font-bold whitespace-nowrap",
        entry.tone,
        className,
      )}
    >
      {entry.label}
    </span>
  );
}
