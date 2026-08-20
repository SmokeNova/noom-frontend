"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { Dialog, DialogBody, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { deleteVideoAction } from "@/app/(app)/library/actions";

export function DeleteDialog({
  videoId,
  videoTitle,
  open,
  onOpenChange,
}: {
  videoId: string;
  videoTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirmDelete() {
    setDeleting(true);
    setError(null);
    /**
     * A Server Action, not `videosApi.remove` — see `library/actions.ts`. It
     * revalidates the layout segment server-side, which a client fetch cannot
     * do, and which is what keeps the sidebar's quota meter from going on
     * claiming a video that has just been deleted.
     */
    // A Server Action is still a network call, and one that rejects — offline,
    // a 500 from the action itself, a deploy mid-click — would otherwise throw
    // straight out of this handler, leaving the dialog stuck on "Deleting…"
    // with no way back and nothing on screen to explain it.
    const result = await deleteVideoAction(videoId).catch(() => ({
      ok: false as const,
      message: "Couldn't delete that video. Please try again.",
    }));

    if (!result.ok) {
      setError(result.message);
      setDeleting(false);
      return;
    }

    onOpenChange(false);
    router.replace("/library");
  }

  return (
    <Dialog open={open} onOpenChange={deleting ? () => undefined : onOpenChange}>
      <DialogContent className="max-w-[420px] gap-0 rounded-3xl p-6.5">
        <DialogBody>
        <DialogTitle className="sr-only">Delete {videoTitle}</DialogTitle>
        <div className="flex items-start gap-3.5">
          <div className="flex size-11 flex-none items-center justify-center rounded-full bg-destructive-soft text-destructive">
            <TriangleAlert className="size-5" strokeWidth={2.25} />
          </div>
          <div className="flex flex-col gap-1 pt-1">
            <span className="text-[19px] font-extrabold tracking-tight">Delete this video?</span>
            <span className="text-[13px] text-muted-foreground">This can&apos;t be undone.</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 rounded-[18px] bg-muted p-4">
          <span className="truncate text-[13.5px] font-bold">{videoTitle}</span>
          <span className="text-[12.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
            The recording, transcript, analytics and share link will be gone forever — nobody will
            be able to open it again. Its storage goes straight back to your quota.
          </span>
        </div>

        {error && (
          <span className="text-[12.5px] font-semibold text-destructive">{error}</span>
        )}

        <div className="flex gap-2.5">
          <Button
            variant="outline"
            size="lg"
            className="flex-1"
            onClick={() => onOpenChange(false)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive-solid"
            size="lg"
            className="flex-1"
            onClick={() => void confirmDelete()}
            disabled={deleting}
          >
            {deleting ? "Deleting…" : "Delete forever"}
          </Button>
        </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
