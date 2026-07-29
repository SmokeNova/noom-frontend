"use client";

import { useRouter } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function DeleteDialog({
  videoTitle,
  open,
  onOpenChange,
}: {
  videoTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();

  function confirmDelete() {
    onOpenChange(false);
    router.push("/library");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[420px] rounded-3xl p-6.5">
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
            The recording, transcript, comments and share link will be gone forever — nobody will
            be able to open it again.
          </span>
        </div>

        <div className="flex gap-2.5">
          <Button variant="outline" size="lg" className="flex-1" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive-solid" size="lg" className="flex-1" onClick={confirmDelete}>
            Delete forever
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
