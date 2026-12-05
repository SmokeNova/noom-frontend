"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Library, LogOut, Settings } from "lucide-react";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/app-shell/theme-toggle";
import { useSupportSession } from "@/components/auth/support-session-banner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { endSession } from "@/lib/auth/end-session";
import { SIGN_IN_PATH } from "@/lib/auth/routes";
import { useAppDataInvalidation } from "@/lib/queries/use-app-data-invalidation";
import type { AppUser } from "@/lib/auth/app-user";
import type { LibrarySummary } from "@/lib/library-summary";
import { cn } from "@/lib/utils";

export function AppHeader({
  user,
  summary,
}: {
  user: AppUser;
  summary: LibrarySummary;
}) {
  const pathname = usePathname();
  const supportSession = useSupportSession();
  const router = useRouter();
  const { clearAll } = useAppDataInvalidation();
  const [signingOut, setSigningOut] = useState(false);
  const libraryActive = pathname.startsWith("/library");
  const usedPercent = Math.min(
    100,
    Math.round(
      (summary.quota.videoCount / Math.max(summary.quota.maxVideos, 1)) * 100,
    ),
  );
  const maxDurationMinutes = Math.round(
    summary.quota.maxVideoDurationSec / 60,
  );

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    if (!(await endSession())) {
      setSigningOut(false);
      return;
    }
    clearAll();
    router.refresh();
    router.replace(SIGN_IN_PATH);
  }

  return (
    <header className="flex min-h-16 flex-none items-center gap-2 border-b border-border px-3 sm:gap-3 sm:px-5">
      <Link
        href="/library"
        aria-label="Noom library"
        className="flex shrink-0 items-center gap-2.5 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <BrandMark size={30} />
        <BrandWordmark className="hidden sm:inline" />
      </Link>

      <div className="mx-1 hidden h-6 w-px bg-border sm:block" />

      <Button
        nativeButton={false}
        render={<Link href="/library" />}
        variant={libraryActive ? "secondary" : "ghost"}
        size="sm"
        className={cn(
          "gap-2",
          libraryActive && "bg-primary-soft text-primary hover:bg-primary-soft",
        )}
      >
        <Library className="size-4" strokeWidth={2.25} />
        Library
      </Button>

      <div className="min-w-1 flex-1" />

      <ThemeToggle />

      {!supportSession && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                className="h-10 max-w-[190px] gap-2 rounded-full py-0 pr-2 pl-1.5"
                aria-label="Open account menu"
              />
            }
          >
            <Avatar className="size-7">
              {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
              <AvatarFallback className="text-[10px] font-extrabold">
                {user.initials}
              </AvatarFallback>
            </Avatar>
            <span className="hidden max-w-24 truncate text-[13px] md:inline">
              {user.name}
            </span>
            <ChevronDown className="size-3.5 text-muted-foreground transition-transform group-aria-expanded/button:rotate-180" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" sideOffset={8} className="w-72 p-2">
            <div className="flex items-center gap-3 px-2 py-2">
              <Avatar size="lg">
                {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt="" />}
                <AvatarFallback className="font-extrabold">
                  {user.initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="mx-1 mb-2 rounded-xl bg-primary-soft p-3">
              <div className="mb-2 flex items-center justify-between gap-2 text-xs font-bold">
                <span>Recording slots</span>
                <span className="font-mono text-primary">
                  {summary.quota.videoCount} of {summary.quota.maxVideos} used
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Recording slots used"
                aria-valuemin={0}
                aria-valuemax={summary.quota.maxVideos}
                aria-valuenow={Math.min(
                  summary.quota.videoCount,
                  summary.quota.maxVideos,
                )}
                className="h-1.5 overflow-hidden rounded-full bg-black/8 dark:bg-white/10"
              >
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${usedPercent}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                Up to {maxDurationMinutes} minutes each
              </p>
            </div>

            <DropdownMenuItem render={<Link href="/settings" />}>
              <Settings />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              disabled={signingOut}
              onClick={handleSignOut}
            >
              <LogOut />
              {signingOut ? "Signing out…" : "Sign out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </header>
  );
}
