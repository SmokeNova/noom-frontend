"use client";

import { usePathname } from "next/navigation";
import { Menu, PanelLeft } from "lucide-react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/app-shell/theme-toggle";
import { PrimaryColorSwatches } from "@/components/app-shell/primary-color-swatches";

/**
 * The crumb no longer names the video.
 *
 * It used to look the title up in the mock array, which a client component can
 * do only because the whole library was a module-level constant. With real
 * videos that would mean either a fetch from the browser for a string the page
 * below already renders as an `<h1>`, or threading the title up through the
 * layout. Neither is worth it — the page's own heading is the title, and this
 * is a breadcrumb.
 */
function useBreadcrumb() {
  const pathname = usePathname();

  if (pathname === "/settings") return "Settings";
  if (pathname.startsWith("/library/")) return "Library / Video";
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
        <SignOutButton variant="outline" size="sm" />
      </div>
    </div>
  );
}
