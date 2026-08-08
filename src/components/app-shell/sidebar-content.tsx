"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Video, Link2, Lock, Users, Settings as SettingsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { FolderTree } from "./folder-tree";
import type { AppUser } from "@/lib/auth/app-user";
import {
  formatBytes,
  recordingBlockedReason,
  type LibrarySummary,
} from "@/lib/library-summary";

/**
 * "Specific people" joined the list when sharing became real. Before Phase 4 no
 * video could be in that state, so the filter would have been a permanent zero.
 */
const NAV_ITEMS = [
  { id: "all", label: "All videos", icon: Video },
  { id: "link", label: "Shared with link", icon: Link2 },
  { id: "emails", label: "Specific people", icon: Users },
  { id: "private", label: "Private", icon: Lock },
] as const;

export function SidebarContent({
  user,
  summary,
  collapsed,
  onNavigate,
  onNewRecording,
}: {
  user: AppUser;
  /** Counts, quota and the upload kill switch, resolved server-side. */
  summary: LibrarySummary;
  collapsed: boolean;
  onNavigate?: () => void;
  /** Opens the New recording dialog, which `AppShell` owns so it survives the mobile
   * drawer closing (the drawer unmounts this component with it). */
  onNewRecording: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeFilter = searchParams.get("filter") ?? "all";

  const showLabel = !collapsed;
  const blockedReason = recordingBlockedReason(summary);
  const slotsPercent = Math.min(
    100,
    Math.round((summary.quota.videoCount / summary.quota.maxVideos) * 100),
  );
  const maxMinutes = Math.round(summary.quota.maxVideoDurationSec / 60);

  return (
    <div className="flex h-full flex-col gap-5 overflow-hidden">
      <Link
        href="/library"
        onClick={onNavigate}
        className="flex h-[30px] flex-none items-center gap-2.5 pl-[5px]"
      >
        <BrandMark size={30} />
        {showLabel && <BrandWordmark />}
      </Link>

      {/* Disabled before capture, never after — see `recordingBlockedReason`. */}
      <Button
        onClick={() => {
          onNavigate?.();
          onNewRecording();
        }}
        disabled={blockedReason !== null}
        title={blockedReason ?? "New recording"}
        aria-label="New recording"
        className="h-[46px] flex-none gap-2 overflow-hidden px-4 text-[14.5px]"
      >
        <span className="size-2.5 rounded-full bg-current" />
        {showLabel && <span>New recording</span>}
      </Button>

      {showLabel && blockedReason && (
        <span className="flex-none text-wrap-pretty rounded-2xl bg-destructive/8 px-3.5 py-2.5 text-[11.5px] font-semibold text-destructive">
          {blockedReason}
        </span>
      )}

      {/*
        This column does **not** scroll, and that is the fix rather than an
        omission. It used to be one `overflow-y-auto` over the nav *and* the
        folder tree with `scrollbar-none` on top, so four folders was enough to
        put "All videos" out of reach behind a scrollbar nobody could see. The
        nav is four fixed rows and the tree is the only thing that grows, so the
        scroll belongs to the tree's list — see `FolderTree`, which takes the
        space this leaves and scrolls inside it.
      */}
      <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-5 overflow-hidden px-1">
        <nav className="flex flex-none flex-col gap-[3px]">
          {NAV_ITEMS.map((item) => {
            const active = pathname === "/library" && activeFilter === item.id;
            const Icon = item.icon;
            const count = summary.counts[item.id];
            return (
              <Link
                key={item.id}
                href={item.id === "all" ? "/library" : `/library?filter=${item.id}`}
                onClick={onNavigate}
                title={item.label}
                className={cn(
                  "flex h-[38px] items-center gap-2.5 overflow-hidden rounded-full px-3 text-[14px] font-semibold whitespace-nowrap",
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-foreground hover:bg-muted"
                )}
              >
                <span
                  className={cn(
                    "-ml-[5px] flex size-[26px] flex-none items-center justify-center rounded-[9px]",
                    active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}
                >
                  <Icon className="size-3.5" strokeWidth={2.25} />
                </span>
                {showLabel && (
                  <>
                    <span className="flex-1">{item.label}</span>
                    <span className="font-mono text-[11.5px] opacity-60">{count}</span>
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        {/*
          Real as of Phase 6. Hidden when the rail is collapsed rather than
          squeezed into it: a folder is identified by its name, and a tree of
          icons with no names is a worse answer than no tree.
        */}
        {showLabel && (
          <FolderTree
            folders={summary.folders}
            maxFolders={summary.maxFolders}
            unfiledCount={summary.unfiledCount}
            onNavigate={onNavigate}
          />
        )}
      </div>

      <div className="flex flex-none flex-col gap-2.5">
        {/*
          The real quota meter (§17.1 `QuotaMeter`), counting slots rather than
          megabytes. It is the same number the record button is disabled on, and
          the one the user can act on: "delete one" is obvious advice, "free up
          80 MB" is a puzzle. The bytes are still shown, as a footnote, because
          knowing roughly how much a library weighs is useful — but nothing is
          divided by them, so nothing here implies a ceiling that isn't there.
        */}
        {showLabel && (
          <div className="flex flex-col gap-2 rounded-2xl bg-primary-soft p-3.5">
            <span className="text-[13px] font-bold whitespace-nowrap">
              {summary.quota.videoCount} of {summary.quota.maxVideos} videos used
            </span>
            <div className="h-1.5 overflow-hidden rounded-full bg-black/8 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${slotsPercent}%` }}
              />
            </div>
            <span className="text-wrap-pretty font-mono text-[11.5px] text-primary">
              Up to {maxMinutes} min each · {formatBytes(summary.quota.storageBytes)} stored
            </span>
          </div>
        )}
        <Link
          href="/settings"
          onClick={onNavigate}
          title={`${user.name} — settings`}
          className={cn(
            "flex h-11 items-center gap-2.5 overflow-hidden rounded-full border border-border py-0 pr-2 pl-1.5",
            pathname === "/settings" && "bg-primary-soft"
          )}
        >
          {user.avatarUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element --
               a short-lived presigned GET on a private bucket; `next/image`
               would cache the signed URL's response past its expiry. */
            <img
              src={user.avatarUrl}
              alt=""
              width={30}
              height={30}
              className="size-[30px] flex-none rounded-full border border-border object-cover"
            />
          ) : (
            <span className="flex size-[30px] flex-none items-center justify-center rounded-full border border-border bg-muted text-[12px] font-extrabold">
              {user.initials}
            </span>
          )}
          {showLabel && (
            <>
              <span className="flex-1 text-left text-[13.5px] font-bold whitespace-nowrap">
                {user.name}
              </span>
              <SettingsIcon className="size-3.5 text-muted-foreground" strokeWidth={2.25} />
            </>
          )}
        </Link>
      </div>
    </div>
  );
}
