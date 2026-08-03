"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Video, Link2, Lock, Plus, Settings as SettingsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import type { AppUser } from "@/lib/auth/app-user";
import { FOLDERS, VIDEOS, videoCountForFolder } from "@/lib/mock-data";

const NAV_ITEMS = [
  { id: "all", label: "All videos", icon: Video, count: VIDEOS.length },
  {
    id: "link",
    label: "Shared with link",
    icon: Link2,
    count: VIDEOS.filter((v) => v.privacy === "link").length,
  },
  {
    id: "private",
    label: "Private",
    icon: Lock,
    count: VIDEOS.filter((v) => v.privacy === "private").length,
  },
] as const;

export function SidebarContent({
  user,
  collapsed,
  onNavigate,
  onNewRecording,
}: {
  user: AppUser;
  collapsed: boolean;
  onNavigate?: () => void;
  /** Opens the New recording dialog, which `AppShell` owns so it survives the mobile
   * drawer closing (the drawer unmounts this component with it). */
  onNewRecording: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeFilter = searchParams.get("filter") ?? "all";
  const inFolder = pathname.startsWith("/library/f/");

  const showLabel = !collapsed;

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

      <Button
        onClick={() => {
          onNavigate?.();
          onNewRecording();
        }}
        title="New recording"
        aria-label="New recording"
        className="h-[46px] flex-none gap-2 overflow-hidden px-4 text-[14.5px]"
      >
        <span className="size-2.5 rounded-full bg-current" />
        {showLabel && <span>New recording</span>}
      </Button>

      <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overflow-x-hidden px-1 scrollbar-none">
        <nav className="flex flex-col gap-[3px]">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === "/library" && !inFolder && activeFilter === item.id;
            const Icon = item.icon;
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
                    <span className="font-mono text-[11.5px] opacity-60">
                      {item.count}
                    </span>
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-col gap-2">
          <div className="flex h-[22px] items-center justify-between px-1">
            {showLabel && (
              <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                Folders
              </span>
            )}
            <Button
              variant="outline"
              size="icon-xs"
              title="New folder"
              aria-label="New folder"
              className={cn("size-[22px] text-muted-foreground", !showLabel && "mx-auto")}
            >
              <Plus className="size-3.5" strokeWidth={2.25} />
            </Button>
          </div>
          <div className="flex flex-col gap-[3px]">
            {FOLDERS.map((folder) => {
              const active = pathname === `/library/f/${folder.id}`;
              return (
                <Link
                  key={folder.id}
                  href={`/library/f/${folder.id}`}
                  onClick={onNavigate}
                  title={folder.name}
                  className={cn(
                    "flex h-9 items-center gap-2.5 overflow-hidden rounded-full px-3.5 text-[13.5px] font-semibold whitespace-nowrap",
                    active
                      ? "bg-primary-soft text-primary"
                      : "text-foreground hover:bg-muted"
                  )}
                >
                  <span
                    className={cn(
                      "-ml-1.5 flex size-[26px] flex-none items-center justify-center rounded-full font-extrabold text-[12px]",
                      active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {folder.name.trim().charAt(0).toUpperCase()}
                  </span>
                  {showLabel && (
                    <>
                      <span className="flex-1 overflow-hidden text-ellipsis">
                        {folder.name}
                      </span>
                      <span className="font-mono text-[11.5px] opacity-55">
                        {videoCountForFolder(folder.id)}
                      </span>
                    </>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-none flex-col gap-2.5">
        {showLabel && (
          <div className="flex flex-col gap-2 rounded-2xl bg-primary-soft p-3.5">
            <span className="text-[13px] font-bold whitespace-nowrap">
              {VIDEOS.length} of 25 videos used
            </span>
            <div className="h-1.5 overflow-hidden rounded-full bg-black/8 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.round((VIDEOS.length / 25) * 100)}%` }}
              />
            </div>
            <span className="text-[12.5px] font-bold text-primary">Go unlimited</span>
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
          <span className="flex size-[30px] flex-none items-center justify-center rounded-full border border-border bg-muted text-[12px] font-extrabold">
            {user.initials}
          </span>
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
