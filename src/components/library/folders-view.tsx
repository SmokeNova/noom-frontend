"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Folder as FolderIcon,
  FolderPlus,
  Inbox,
  MoreHorizontal,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FolderDialog, type FolderDialogMode } from "@/components/app-shell/folder-dialog";
import { EmptyState } from "./empty-state";
import { flattenFolders } from "@/lib/folders";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Folder } from "@/lib/types";

/** Mirrors `QUOTAS.maxFolderDepth`, as `FolderTree` does. */
const MAX_DEPTH = 3;

/**
 * `/library/folders` — every folder on one page (§13.1, extended).
 *
 * The sidebar's tree is a *navigation* control and it is the right shape for
 * three folders. It is the wrong shape for twenty: a rail 200px tall showing a
 * nested list has no room for a name, a count and an actions menu on one row, so
 * finding "the folder with the demos in it" means scrolling a window the size of
 * a postage stamp. This page answers the other question — *what folders do I
 * have, and how do I tidy them* — with the library's own card geometry, a search
 * box, and every folder's parent spelled out rather than implied by an indent.
 *
 * It is a **flat, searchable list rather than a second tree**, deliberately. A
 * tree here would be the sidebar again, only wider, and the one thing the
 * sidebar cannot do is show a subfolder without its parent expanded — which is
 * exactly what searching for a name has to do.
 *
 * Writes go through the same `FolderDialog` the sidebar uses, then
 * `router.refresh()`. One dialog, one set of error messages, one place where
 * `folder_name_taken` becomes a sentence.
 */
export function FoldersView({
  folders,
  maxFolders,
  unsortedCount,
}: {
  folders: Folder[];
  maxFolders: number;
  /** Videos filed nowhere — the "Unsorted" card, and not a folder. */
  unsortedCount: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<
    { mode: FolderDialogMode; folder?: Folder; parentId?: string | null } | null
  >(null);

  const flat = useMemo(() => flattenFolders(folders), [folders]);
  const nameById = useMemo(
    () => new Map(flat.map((folder) => [folder.id, folder.name])),
    [flat],
  );

  const total = flat.length;
  const atQuota = maxFolders > 0 && total >= maxFolders;
  const filed = flat.reduce((sum, folder) => sum + folder.videoCount, 0);

  const term = query.trim().toLowerCase();
  const visible = term
    ? flat.filter((folder) => folder.name.toLowerCase().includes(term))
    : flat;

  return (
    <div className="flex flex-col gap-5.5 px-5 py-6 sm:px-7.5 sm:py-7">
      <div className="flex flex-col gap-4">
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href="/library" />}
          className="self-start"
        >
          <ArrowLeft className="size-4" strokeWidth={2.25} />
          Library
        </Button>

        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[30px] leading-tight font-extrabold tracking-tight sm:text-[34px]">
              Folders
            </h1>
            <span className="text-sm font-medium text-muted-foreground">
              {maxFolders > 0 ? `${total} of ${maxFolders} used` : plural(total, "folder")} ·{" "}
              {plural(filed, "recording")} filed
            </span>
          </div>

          <Button
            disabled={atQuota}
            title={atQuota ? `You've used all ${maxFolders} folders.` : "New folder"}
            onClick={() => setDialog({ mode: "create", parentId: null })}
            className="gap-2"
          >
            <FolderPlus className="size-4" strokeWidth={2.25} />
            New folder
          </Button>
        </div>
      </div>

      {/*
        The same pill as the library's search box, and only worth showing once
        there is enough to search. Client-side, unlike the library's — a folder
        list is capped at twenty rows that are already in this component, so a
        round trip per keystroke would buy nothing.
      */}
      {total > 4 && (
        <div className="flex h-[42px] items-center gap-2 rounded-full border border-border bg-background px-4 sm:max-w-[320px]">
          <Search className="size-4 flex-none text-muted-foreground" strokeWidth={2.25} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a folder"
            aria-label="Find a folder"
            className="w-full flex-1 border-none bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {/*
          Not a folder, and first for the same reason it is first in the sidebar:
          it is where every recording lands until it is filed, so on day one it
          is the only card with anything in it. Dashed rather than solid, and
          with no actions menu, because it cannot be renamed, nested or deleted.
        */}
        {!term && (
          <CardShell
            href="/library?folderId=root"
            icon={<Inbox className="size-4.5" strokeWidth={2.25} />}
            title="Unsorted"
            subtitle="Not in a folder yet"
            count={unsortedCount}
            dashed
          />
        )}

        {visible.map((folder) => (
          <CardShell
            key={folder.id}
            href={`/library/f/${folder.id}`}
            icon={<FolderIcon className="size-4.5" strokeWidth={2.25} />}
            title={folder.name}
            subtitle={
              folder.parentId
                ? `in ${nameById.get(folder.parentId) ?? "a folder"}`
                : folder.children.length > 0
                  ? plural(folder.children.length, "subfolder")
                  : "Top level"
            }
            count={folder.videoCount}
            active={pathname === `/library/f/${folder.id}`}
            actions={
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Actions for ${folder.name}`}
                      /*
                        `relative z-10` so it sits above the link's `after:`
                        overlay. Without it the whole card swallows the click and
                        the menu can never be opened — the standard trap of the
                        stretched-link pattern.
                      */
                      className="relative z-10 size-8 rounded-full p-0 text-muted-foreground"
                    >
                      <MoreHorizontal className="size-4" strokeWidth={2.25} />
                    </Button>
                  }
                />
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem
                    onClick={() => setDialog({ mode: "rename", folder, parentId: folder.parentId })}
                  >
                    Rename
                  </DropdownMenuItem>
                  {folder.depth < MAX_DEPTH && !atQuota && (
                    <DropdownMenuItem
                      onClick={() => setDialog({ mode: "create", folder, parentId: folder.id })}
                    >
                      New subfolder
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setDialog({ mode: "delete", folder, parentId: folder.parentId })}
                  >
                    Delete folder
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            }
          />
        ))}
      </div>

      {total === 0 && (
        <EmptyState
          title="No folders yet"
          description="Folders group recordings that belong together — a project, a client, a week. Make one and file a recording into it from its page, or straight from the save screen after a take."
        />
      )}

      {total > 0 && visible.length === 0 && (
        <EmptyState
          title="No folders match"
          description="Nothing here is called that. Try a shorter term, or clear the box to see them all."
        />
      )}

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
 * One card. Deliberately the library's `VideoCard` geometry — `rounded-2xl`, a
 * `border-border` frame on `bg-card`, the same hover lift — so moving between
 * the two pages does not feel like moving between two apps.
 *
 * The link is stretched with `after:absolute after:inset-0` rather than wrapping
 * the card, because the card contains a menu button and a link cannot contain a
 * button. Anything that must stay clickable sits above the overlay with `z-10`.
 */
function CardShell({
  href,
  icon,
  title,
  subtitle,
  count,
  actions,
  active,
  dashed,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  count: number;
  actions?: React.ReactNode;
  active?: boolean;
  dashed?: boolean;
}) {
  return (
    <div
      className={cn(
        "group relative flex flex-col gap-3.5 rounded-2xl border bg-card p-4 transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-22px_rgba(10,10,20,0.45)] focus-within:ring-3 focus-within:ring-ring/40",
        dashed ? "border-dashed border-border" : "border-border",
        active && "border-primary",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={cn(
            "flex size-10 flex-none items-center justify-center rounded-xl",
            dashed ? "bg-muted text-muted-foreground" : "bg-primary-soft text-primary",
          )}
        >
          {icon}
        </span>
        {actions ?? <span className="size-8" />}
      </div>

      <div className="flex flex-col gap-1">
        <Link
          href={href}
          className="line-clamp-2 text-[15.5px] leading-snug font-bold tracking-tight text-wrap-pretty outline-none after:absolute after:inset-0 after:rounded-2xl after:content-['']"
        >
          {title}
        </Link>
        <span className="truncate font-mono text-[11.5px] text-muted-foreground">{subtitle}</span>
      </div>

      <span className="font-mono text-[12px] text-muted-foreground">
        {plural(count, "recording")}
      </span>
    </div>
  );
}
