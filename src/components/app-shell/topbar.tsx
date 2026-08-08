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
  /*
    The two named segments under `/library` come first. Without them the
    catch-all below claimed the folders page and every folder route as
    "Library / Video", which is the one thing a breadcrumb must not do — say
    you are somewhere you are not.
  */
  if (pathname === "/library/folders") return "Library / Folders";
  if (pathname.startsWith("/library/f/")) return "Library / Folder";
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
        /*
          `aria-label` beside the tooltip, not instead of it. `title` alone is a
          last-resort accessible name — it is skipped when anything else is
          present, is not exposed at all on touch, and several screen readers
          are configured to ignore it. Every other icon-only control in the app
          already carries one; these two were the pair that did not.
        */
        aria-label="Toggle sidebar"
        title="Toggle sidebar"
        onClick={onToggleSidebar}
      >
        <PanelLeft className="size-4" strokeWidth={2.25} />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="lg:hidden"
        aria-label="Open menu"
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
