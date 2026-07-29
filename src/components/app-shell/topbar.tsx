"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/app-shell/theme-toggle";
import { PrimaryColorSwatches } from "@/components/app-shell/primary-color-swatches";
import { getFolderById, getVideoById } from "@/lib/mock-data";

function useBreadcrumb() {
  const pathname = usePathname();

  if (pathname === "/settings") return "Settings";
  if (pathname === "/library") return "Library";

  const folderMatch = pathname.match(/^\/library\/f\/([^/]+)/);
  if (folderMatch) {
    const folder = getFolderById(folderMatch[1]);
    return folder ? `Library / ${folder.name}` : "Library";
  }

  const videoMatch = pathname.match(/^\/library\/([^/]+)/);
  if (videoMatch) {
    const video = getVideoById(videoMatch[1]);
    return video ? `Library / ${video.title}` : "Library";
  }

  return "Library";
}

export function Topbar({
  onToggleSidebar,
  onOpenMobileNav,
}: {
  onToggleSidebar: () => void;
  onOpenMobileNav: () => void;
}) {
  const crumb = useBreadcrumb();

  return (
    <div className="flex min-h-[58px] flex-none flex-wrap items-center gap-3 border-b border-border px-4 py-2.5 sm:px-5.5">
      <Button
        variant="outline"
        size="icon"
        className="hidden lg:flex"
        title="Toggle sidebar"
        onClick={onToggleSidebar}
      >
        <PanelLeft className="size-4" strokeWidth={2.25} />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="lg:hidden"
        title="Open menu"
        onClick={onOpenMobileNav}
      >
        <Menu className="size-4" strokeWidth={2.25} />
      </Button>

      <span className="mr-1 min-w-0 flex-shrink truncate text-[13.5px] font-bold text-muted-foreground">
        {crumb}
      </span>

      <div className="min-w-2 flex-1" />

      <div className="flex flex-none items-center gap-2.5">
        <PrimaryColorSwatches className="hidden sm:flex" />
        <Separator orientation="vertical" className="hidden h-[22px] sm:block" />
        <ThemeToggle />
        <Button variant="outline" size="sm" nativeButton={false} render={<Link href="/login" />}>
          Sign out
        </Button>
      </div>
    </div>
  );
}
