"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, Folder as FolderIcon, FolderPlus, Inbox, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { countFolders } from "@/lib/library-summary";
import type { Folder } from "@/lib/types";
import { FolderDialog, type FolderDialogMode } from "./folder-dialog";

/** Mirrors `QUOTAS.maxFolderDepth`. Only used to hide an "Add subfolder" item. */
const MAX_DEPTH = 3;

/**
 * The sidebar's folder tree (§13.1).
 *
 * A `<Link>` per folder rather than a client-side filter, because a folder is a
 * *place*: `/library/f/:id` is bookmarkable, survives a refresh, and lets the
 * back button walk out of a folder — none of which a piece of component state
 * would give. §17's route, kept as §17 wrote it.
 *
 * Writes go straight to the API from the browser and then `router.refresh()`,
 * which re-renders the layout this tree lives in. A Server Action would work
 * too and is what deleting a *video* uses (see `library/actions.ts`, and the
 * cache bug it documents) — the difference is that this component owns a dialog
 * that stays open across a failed submit, and a Server Action's redirect-shaped
 * error handling fits that badly.
 */
export function FolderTree({
  folders,
  maxFolders,
  unfiledCount,
  onNavigate,
}: {
  folders: Folder[];
  maxFolders: number;
  unfiledCount: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [dialog, setDialog] = useState<
    { mode: FolderDialogMode; folder?: Folder; parentId?: string | null } | null
  >(null);

  const total = countFolders(folders);
  const atQuota = maxFolders > 0 && total >= maxFolders;
  const unfiledActive = pathname === "/library" && searchParams.get("folderId") === "root";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          Folders
        </span>
        <Button
          variant="ghost"
          size="sm"
          aria-label="New folder"
          title={atQuota ? `You've used all ${maxFolders} folders.` : "New folder"}
          disabled={atQuota}
          onClick={() => setDialog({ mode: "create", parentId: null })}
          className="-mr-1 size-7 rounded-full p-0 text-muted-foreground"
        >
          <FolderPlus className="size-3.5" strokeWidth={2.25} />
        </Button>
      </div>

      {folders.length === 0 ? (
        <span className="text-wrap-pretty px-1 text-[12px] text-muted-foreground">
          No folders yet. Make one to group recordings.
        </span>
      ) : (
        <div className="flex flex-col gap-[2px]">
          {folders.map((folder) => (
            <FolderRow
              key={folder.id}
              folder={folder}
              onNavigate={onNavigate}
              onAction={(mode, target, parentId) =>
                setDialog({ mode, folder: target, parentId })
              }
              canNest={!atQuota}
            />
          ))}
        </div>
      )}

      {/*
        Not a folder, and deliberately below the tree rather than inside it.
        "Unfiled" is where every new recording lands, so without a way to ask
        for it the one view a user needs most would be unreachable — but it is a
        *filter*, not a place with a name, so it cannot be renamed or deleted.

        It is built out of the same four columns as a folder row — disclosure,
        icon, label, count — with the disclosure and the actions slot standing
        empty, so its icon and its number sit on the same two vertical lines the
        folders above use rather than a hand's width to the left of them.
      */}
      <div
        className={cn(
          "flex h-8 items-center gap-0.5 rounded-full pr-1",
          unfiledActive ? "bg-primary-soft text-primary" : "text-muted-foreground hover:bg-muted",
        )}
      >
        <span className="size-6 flex-none" aria-hidden />
        <Link
          href="/library?folderId=root"
          onClick={onNavigate}
          className="flex h-8 min-w-0 flex-1 items-center gap-2 text-[13px] font-semibold"
        >
          <Inbox className="size-3.5 flex-none" strokeWidth={2.25} />
          <span className="min-w-0 flex-1 truncate">Unfiled</span>
          <span className="w-5 flex-none text-right font-mono text-[11px] opacity-60">
            {unfiledCount}
          </span>
        </Link>
        <span className="size-6 flex-none" aria-hidden />
      </div>

      {dialog && (
        <FolderDialog
          mode={dialog.mode}
          folder={dialog.folder}
          parentId={dialog.parentId ?? null}
          open
          onOpenChange={(open) => !open && setDialog(null)}
          onDone={() => {
            setDialog(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function FolderRow({
  folder,
  onNavigate,
  onAction,
  canNest,
}: {
  folder: Folder;
  onNavigate?: () => void;
  onAction: (mode: FolderDialogMode, folder: Folder, parentId: string | null) => void;
  canNest: boolean;
}) {
  const pathname = usePathname();
  const active = pathname === `/library/f/${folder.id}`;
  const hasChildren = folder.children.length > 0;

  /**
   * Expanded by default when this folder or one of its descendants is open, so
   * a deep link lands with the path to it already unfolded rather than with the
   * active row hidden inside a collapsed parent.
   */
  const [open, setOpen] = useState(() => containsPath(folder, pathname));

  return (
    <div className="flex flex-col gap-[2px]">
      <div
        className={cn(
          "group/folder flex h-8 items-center gap-0.5 rounded-full pr-1",
          active ? "bg-primary-soft text-primary" : "hover:bg-muted",
        )}
        style={{ paddingLeft: `${(folder.depth - 1) * 12}px` }}
      >
        {/*
          The disclosure column is always this wide, whether or not there is a
          triangle to put in it, so a leaf and its siblings with children start
          their names at the same x. What used to be *only* that gap is now
          followed by a folder icon on every row, which is what makes a leaf
          look like a folder rather than like a line of text that lost its
          bullet.
        */}
        {hasChildren ? (
          <Button
            variant="ghost"
            size="sm"
            aria-label={open ? `Collapse ${folder.name}` : `Expand ${folder.name}`}
            onClick={() => setOpen((v) => !v)}
            className="size-6 flex-none rounded-full p-0 hover:bg-transparent"
          >
            <ChevronRight
              className={cn("size-3.5 transition-transform", open && "rotate-90")}
              strokeWidth={2.5}
            />
          </Button>
        ) : (
          <span className="size-6 flex-none" aria-hidden />
        )}

        <Link
          href={`/library/f/${folder.id}`}
          onClick={onNavigate}
          title={folder.name}
          className="flex h-8 min-w-0 flex-1 items-center gap-2 text-[13px] font-semibold"
        >
          <FolderIcon className="size-3.5 flex-none" strokeWidth={2.25} />
          <span className="min-w-0 flex-1 truncate">{folder.name}</span>
          {/*
            A fixed column rather than a shrink-to-fit span: counts are
            right-aligned against the actions button, so 1 and 12 end on the
            same edge instead of drifting with the number of digits.
          */}
          <span className="w-5 flex-none text-right font-mono text-[11px] opacity-60">
            {folder.videoCount}
          </span>
        </Link>

        <DropdownMenu>
          {/*
            Always in the DOM rather than rendered on hover: a control that
            appears only under a pointer is one a keyboard user cannot reach,
            and one a touch device never shows at all. Hover only changes its
            opacity, and `focus-visible` brings it back for the keyboard.
          */}
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Actions for ${folder.name}`}
                className="size-6 flex-none rounded-full p-0 opacity-0 group-hover/folder:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100"
              >
                <MoreHorizontal className="size-3.5" strokeWidth={2.25} />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={() => onAction("rename", folder, folder.parentId)}>
              Rename
            </DropdownMenuItem>
            {folder.depth < MAX_DEPTH && canNest && (
              <DropdownMenuItem onClick={() => onAction("create", folder, folder.id)}>
                New subfolder
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onAction("delete", folder, folder.parentId)}
            >
              Delete folder
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {hasChildren && open && (
        <div className="flex flex-col gap-[2px]">
          {folder.children.map((child) => (
            <FolderRow
              key={child.id}
              folder={child}
              onNavigate={onNavigate}
              onAction={onAction}
              canNest={canNest}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function containsPath(folder: Folder, pathname: string): boolean {
  return (
    pathname === `/library/f/${folder.id}` ||
    folder.children.some((child) => containsPath(child, pathname))
  );
}
