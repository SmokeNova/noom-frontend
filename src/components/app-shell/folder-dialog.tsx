"use client";

import { useState } from "react";
import { Dialog, DialogBody, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError } from "@/components/form/form-error";
import { ApiError, foldersApi } from "@/lib/api/client";
import type { Folder } from "@/lib/types";

export type FolderDialogMode = "create" | "rename" | "delete";

/**
 * One dialog for all three folder writes, because they share a shape: a small
 * form, one API call, and a failure that must leave the dialog open with the
 * reason on screen rather than closing it and losing what was typed.
 *
 * Deleting is the one that asks a real question. The two strategies are not
 * "confirm or cancel" — they are two different outcomes, and the safe one is
 * the default the API also defaults to.
 */
export function FolderDialog({
  mode,
  folder,
  parentId,
  open,
  onOpenChange,
  onDone,
}: {
  mode: FolderDialogMode;
  /** The folder being renamed or deleted. Absent when creating. */
  folder?: Folder;
  /** The parent a new folder goes under. `null` is the top level. */
  parentId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDone: () => void;
}) {
  const [name, setName] = useState(mode === "rename" ? (folder?.name ?? "") : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(strategy?: "move-to-root" | "delete-contents") {
    setBusy(true);
    setError(null);

    try {
      if (mode === "create") await foldersApi.create({ name: name.trim(), parentId });
      else if (mode === "rename" && folder) await foldersApi.update(folder.id, { name: name.trim() });
      else if (mode === "delete" && folder) await foldersApi.remove(folder.id, strategy!);
      onDone();
    } catch (err) {
      setError(messageFor(err));
      setBusy(false);
    }
  }

  if (mode === "delete" && folder) {
    const nested = folder.children.length;
    return (
      <Dialog open={open} onOpenChange={busy ? () => undefined : onOpenChange}>
        <DialogContent className="max-w-[440px] gap-0 rounded-3xl p-6.5">
          <DialogBody>
          <DialogTitle className="text-[19px] font-extrabold tracking-tight">
            Delete “{folder.name}”?
          </DialogTitle>
          <span className="text-[13.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
            {folder.videoCount === 0 && nested === 0
              ? "This folder is empty."
              : `It holds ${countLabel(folder.videoCount, "recording")}${
                  nested > 0 ? ` and ${countLabel(nested, "subfolder")}` : ""
                }. Choose what happens to them.`}
          </span>

          <FormError>{error}</FormError>

          <div className="flex flex-col gap-4 pt-1">
            <div className="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-start">
              <div className="min-w-0">
                <p className="text-[14px] font-bold">Keep the recordings</p>
                <p className="mt-0.5 text-[12.5px] leading-[1.5] text-muted-foreground">
                  Move them to Unsorted. Subfolders move with the folder.
                </p>
              </div>
              <Button
                size="sm"
                className="shrink-0 rounded-lg"
                disabled={busy}
                onClick={() => void submit("move-to-root")}
              >
                Keep recordings
              </Button>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-border/70 pt-4 max-sm:flex-col max-sm:items-start">
              <div className="min-w-0">
                <p className="text-[14px] font-bold text-destructive">Delete all recordings</p>
                <p className="mt-0.5 text-[12.5px] leading-[1.5] text-muted-foreground">
                  Permanently delete everything in this folder and return its storage to your quota.
                </p>
              </div>
              <Button
                variant="destructive"
                size="sm"
                className="shrink-0 rounded-lg"
                disabled={busy}
                onClick={() => void submit("delete-contents")}
              >
                Delete all
              </Button>
            </div>
            <div className="flex justify-end border-t border-border/70 pt-3">
              <Button variant="ghost" size="sm" className="rounded-lg" disabled={busy} onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
            </div>
          </div>
          </DialogBody>
        </DialogContent>
      </Dialog>
    );
  }

  const creating = mode === "create";
  const canSubmit = name.trim().length > 0 && !busy;

  return (
    <Dialog open={open} onOpenChange={busy ? () => undefined : onOpenChange}>
      <DialogContent className="max-w-[420px] gap-0 rounded-3xl p-6.5">
        <DialogBody>
        <DialogTitle className="text-[19px] font-extrabold tracking-tight">
          {creating ? (parentId ? "New subfolder" : "New folder") : "Rename folder"}
        </DialogTitle>

        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (canSubmit) void submit();
          }}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="folder-name">Name</Label>
            <Input
              id="folder-name"
              value={name}
              autoFocus
              maxLength={100}
              placeholder="Product demos"
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <FormError>{error}</FormError>

          <div className="flex gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="flex-1"
              disabled={busy}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="lg" className="flex-1" disabled={!canSubmit}>
              {busy ? "Saving…" : creating ? "Create" : "Save"}
            </Button>
          </div>
        </form>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

/**
 * The API's machine codes, turned into sentences.
 *
 * Branching on `code` and never on the message, for the reason `ApiError`
 * exists: `folder_name_taken` and `quota_folders_exceeded` both arrive as a
 * refusal, and only one of them is fixed by typing something else.
 */
function messageFor(error: unknown): string {
  if (!(error instanceof ApiError)) return "Something went wrong. Try again.";

  switch (error.code) {
    case "folder_name_taken":
      return "You already have a folder with that name here.";
    case "quota_folders_exceeded":
      return "You've used all your folders. Delete one to make another.";
    case "folder_depth_exceeded":
      return "Folders can only be nested three levels deep.";
    case "folder_not_found":
      return "That folder is no longer there.";
    case "rate_limited":
      return "Too many changes at once. Wait a moment and try again.";
    default:
      return error.message || "Something went wrong. Try again.";
  }
}

function countLabel(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}
