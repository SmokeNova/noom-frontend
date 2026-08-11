"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, FolderInput } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { videosApi } from "@/lib/api/client";
import { messageOf, toastError } from "@/lib/toast";
import { cn } from "@/lib/utils";
import type { Folder } from "@/lib/types";

/**
 * Filing a recording (§13.1's drag-to-move, as a menu).
 *
 * A menu rather than drag-and-drop, and that is a decision rather than a
 * shortcut: the destinations are a tree of at most twenty items, a menu shows
 * all of them at once with their nesting intact, and it works from a keyboard
 * and on a phone — none of which a drag target does without a second
 * implementation for each. The API call is the same `PATCH /videos/:id
 * { folderId }` §13.1 specifies either way.
 *
 * `router.refresh()` afterwards, because the move changes two things this
 * component does not render: the sidebar's per-folder counts, and which videos
 * the current folder page contains.
 */
export function MoveToFolder({
  videoId,
  currentFolderId,
  folders,
}: {
  videoId: string;
  /** `""` for a video that is not filed anywhere. */
  currentFolderId: string;
  /** Flattened depth-first, so the menu reads in tree order. */
  folders: Folder[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const current = folders.find((f) => f.id === currentFolderId);

  async function move(folderId: string | null) {
    if (folderId === (currentFolderId || null)) return;
    setBusy(true);
    try {
      await videosApi.update(videoId, { folderId });
      router.refresh();
    } catch (error) {
      /**
       * There was no `catch` here at all, and the absence was invisible: an
       * error thrown in an event handler is not caught by any error boundary,
       * so a failed move un-pressed the button and left the menu showing the
       * old folder with no explanation. A toast is the right surface — the page
       * underneath is still correct, it is the action that did not happen.
       */
      toastError(
        "Couldn’t move this recording.",
        messageOf(error, "The server didn’t accept the change. Try again in a moment."),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" disabled={busy} title="Move to folder">
            <FolderInput className="size-4" strokeWidth={2.25} />
            <span className="max-w-[140px] truncate">{current ? current.name : "Unsorted"}</span>
            {/*
              The caret is the only thing distinguishing this from the Delete
              and Share buttons beside it — without it the control reads as
              "press to file", and what it actually does is open a list.
            */}
            <ChevronDown
              className="size-3.5 opacity-60 transition-transform group-aria-expanded/button:rotate-180"
              strokeWidth={2.5}
            />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem
          onClick={() => void move(null)}
          className={cn(!currentFolderId && "bg-primary-soft text-primary")}
        >
          Unsorted
        </DropdownMenuItem>
        {folders.length > 0 && <DropdownMenuSeparator />}
        {folders.map((folder) => (
          <DropdownMenuItem
            key={folder.id}
            onClick={() => void move(folder.id)}
            className={cn(folder.id === currentFolderId && "bg-primary-soft text-primary")}
            // Indented by depth so a subfolder is legibly inside its parent —
            // the flattened list would otherwise read as twenty siblings.
            style={{ paddingLeft: `${10 + (folder.depth - 1) * 14}px` }}
          >
            <span className="truncate">{folder.name}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
