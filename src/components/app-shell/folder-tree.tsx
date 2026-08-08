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
 * The icon column, matched to `SidebarContent`'s nav tiles: `size-[26px]`
 * pulled 5px left inside a `px-3` row, so a folder glyph and a nav glyph share
 * a centre line and their labels share a left edge. Changing one without the
 * other is what put the tree half a tile out.
 */
const ICON_SLOT_CLASS = "-ml-[5px] flex size-[26px] flex-none items-center justify-center";
const ICON_CLASS = "size-3.5";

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
  const unsortedActive = pathname === "/library" && searchParams.get("folderId") === "root";
  const allFoldersActive = pathname === "/library/folders";

  return (
    /*
      `min-h-0 flex-1` so this section takes whatever the nav above it leaves and
      no more. The header below is `flex-none` and the list is the only thing
      that scrolls — the whole point of the layout, see `SidebarContent`.
    */
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex flex-none items-center justify-between gap-2 px-1">
        {/*
          A link as well as a heading. Twenty folders do not fit in a rail on a
          laptop, and scrolling a 200px window is a poor way to find one of them
          — so the label doubles as the way into the page that shows them all.
        */}
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href="/library/folders" onClick={onNavigate} />}
          title="All folders"
          className={cn(
            "-ml-1 h-6 rounded-full px-1.5 font-mono text-[10.5px] font-bold tracking-[0.14em] uppercase",
            allFoldersActive ? "text-primary" : "text-muted-foreground",
          )}
        >
          Folders
        </Button>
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

      {/*
        The scroll region, and the only one in the sidebar.

        `scrollbar-thin` rather than the `scrollbar-none` this list used to
        inherit: a hidden scrollbar on a list that clips is indistinguishable
        from a list that ends, and "where did my folder go" is the bug that
        produced.

        `-mr-1` cancels exactly the `px-1` on the column above, putting the bar
        on the rail's own edge, and `pr-1.5` holds the rows off it so a hovered
        row's rounded highlight is never cut by the gutter. It has to be exactly
        that 4px: the parent clips at `overflow-hidden`, so a wider negative
        margin pushes part of the scrollbar out of the visible box — which is
        how a bar can be present, painted, and still look absent.
      */}
      <div className="-mr-1 flex min-h-0 flex-1 flex-col gap-[2px] overflow-x-hidden overflow-y-auto pr-1.5 pb-px scrollbar-thin">
        {/*
          Not a folder, and at the **top** of the section rather than under the
          tree. "Unsorted" is where every recording lands until it is filed, so
          it is the row with something in it on day one and the one most often
          wanted; sitting below a list that can grow to twenty pushed it off the
          bottom of the rail exactly when it mattered.

          It is not a place with a name — it is the `folderId=root` filter — so
          it cannot be renamed, nested or deleted, and it carries no actions
          menu. It is built from the same three columns as a folder row so its
          icon and its number sit on the same vertical lines.
        */}
        <FolderLink
          href="/library?folderId=root"
          icon={<Inbox className={ICON_CLASS} strokeWidth={2.25} />}
          label="Unsorted"
          count={unfiledCount}
          active={unsortedActive}
          onNavigate={onNavigate}
        />

        {folders.length === 0 ? (
          <span className="text-wrap-pretty px-3 pt-1 text-[12px] text-muted-foreground">
            No folders yet. Make one to group recordings.
          </span>
        ) : (
          folders.map((folder) => (
            <FolderRow
              key={folder.id}
              folder={folder}
              onNavigate={onNavigate}
              onAction={(mode, target, parentId) =>
                setDialog({ mode, folder: target, parentId })
              }
              canNest={!atQuota}
            />
          ))
        )}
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

/**
 * A row that is only a link — the "Unsorted" filter, and nothing else so far.
 *
 * Same three columns as `FolderRow` and deliberately so: it has no disclosure
 * and no actions menu, but its icon and its count must land on the same two
 * lines as the folders under it or the section reads as two lists.
 */
function FolderLink({
  href,
  icon,
  label,
  count,
  active,
  onNavigate,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  count: number;
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "flex h-8 items-center rounded-full px-3 text-[13px] font-semibold",
        active ? "bg-primary-soft text-primary" : "text-muted-foreground hover:bg-muted",
      )}
    >
      <span className={ICON_SLOT_CLASS}>{icon}</span>
      <span className="min-w-0 flex-1 truncate pl-2.5">{label}</span>
      <span className="flex size-6 flex-none items-center justify-end font-mono text-[11px] tabular-nums opacity-60">
        {count}
      </span>
    </Link>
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
          "group/folder relative flex h-8 items-center rounded-full px-3",
          active ? "bg-primary-soft text-primary" : "hover:bg-muted",
        )}
        // The nesting indent, on top of the `px-3` that lines this column up
        // with the nav above it.
        style={{ paddingLeft: `${12 + (folder.depth - 1) * 12}px` }}
      >
        <Link
          href={`/library/f/${folder.id}`}
          onClick={onNavigate}
          title={folder.name}
          className="flex h-8 min-w-0 flex-1 items-center gap-2.5 text-[13px] font-semibold"
        >
          {/*
            One column, 26px wide and pulled 5px left — the exact geometry of
            the nav items' icon tiles above, so every glyph in the sidebar sits
            on one vertical line and every label starts on another.

            A chevron when the folder has children, the folder glyph when it
            does not: the disclosure triangle *is* the icon for something that
            opens, and giving each its own column was what pushed the whole
            tree a tile's width to the right of the nav.
          */}
          <span className={ICON_SLOT_CLASS}>
            {hasChildren ? (
              <ChevronRight
                className={cn(ICON_CLASS, "transition-transform", open && "rotate-90")}
                strokeWidth={2.5}
              />
            ) : (
              <FolderIcon className={ICON_CLASS} strokeWidth={2.25} />
            )}
          </span>
          <span className="min-w-0 flex-1 truncate">{folder.name}</span>
        </Link>

        {/*
          Expanding is a click on the chevron, which is inside the link — so it
          needs its own hit area on top of it rather than beside it. Absolutely
          positioned over the icon column, and only where there is something to
          expand.
        */}
        {hasChildren && (
          <Button
            variant="ghost"
            size="sm"
            aria-label={open ? `Collapse ${folder.name}` : `Expand ${folder.name}`}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="absolute size-6 rounded-full p-0 hover:bg-transparent"
            style={{ left: `${7 + (folder.depth - 1) * 12}px` }}
          />
        )}

        {/*
          The count and the actions button share one 24px cell at the right
          edge, and cross-fade. Reserving a column for each is what made the
          number float a thumb's width from the edge on every row, for the sake
          of a button that is only there under a pointer — so instead the number
          fades out as the button fades in, and the row's right edge lines up
          with the nav counts above whichever one is showing.

          The button stays in the DOM the whole time rather than being rendered
          on hover: a control that only exists under a pointer is one a keyboard
          cannot reach and a touch device never shows.
        */}
        <span className="relative flex size-6 flex-none items-center justify-end">
          <span className="pointer-events-none font-mono text-[11px] tabular-nums opacity-60 transition-opacity group-hover/folder:opacity-0 group-focus-within/folder:opacity-0 group-has-data-[popup-open]/folder:opacity-0">
            {folder.videoCount}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Actions for ${folder.name}`}
                  className="absolute inset-0 size-6 rounded-full p-0 opacity-0 transition-opacity group-hover/folder:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100"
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
        </span>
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
