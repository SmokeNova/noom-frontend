"use client";

import { Suspense, useState } from "react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { SidebarContent } from "@/components/app-shell/sidebar-content";
import { Topbar } from "@/components/app-shell/topbar";
import { NewRecordingDialog } from "@/components/recorder/new-recording-dialog";
import { RecoveryPrompt } from "@/components/recorder/recovery-prompt";
import type { AppUser } from "@/lib/auth/app-user";
import type { LibrarySummary } from "@/lib/library-summary";
import { cn } from "@/lib/utils";

/**
 * `user` and `summary` are both resolved in the layout above and passed down
 * rather than fetched here: this is a Client Component, so reaching for the
 * session from inside it would mean an authenticated request from the browser
 * to render a name and a quota bar the server already had.
 */
export function AppShell({
  user,
  summary,
  children,
}: {
  user: AppUser;
  summary: LibrarySummary;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [newRecordingOpen, setNewRecordingOpen] = useState(false);

  return (
    <div className="flex h-dvh max-h-dvh flex-col gap-3.5 overflow-hidden bg-background p-2.5 text-foreground sm:p-4">
      {/*
        Visible only when focused, which is the whole design: the sidebar is a
        nav list, a folder tree and a quota panel, and without this a keyboard
        user tabs through all of it on every navigation to reach the page. It is
        the first focusable thing in the document, so one Tab from the top of the
        page skips the lot.
      */}
      <a
        href="#main-content"
        className="sr-only rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50"
      >
        Skip to content
      </a>

      <div className="relative flex min-h-0 flex-1 overflow-hidden rounded-3xl border border-border bg-card shadow-[0_30px_60px_-40px_rgba(10,10,20,0.35)]">
        <aside
          aria-label="Library navigation"
          className={cn(
            "hidden flex-none flex-col border-r border-border bg-background p-4 transition-[width] duration-200 lg:flex",
            collapsed ? "w-[76px]" : "w-[264px]"
          )}
        >
          <Suspense fallback={null}>
            <SidebarContent
              user={user}
              summary={summary}
              collapsed={collapsed}
              onNewRecording={() => setNewRecordingOpen(true)}
            />
          </Suspense>
        </aside>

        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetContent side="left" className="w-[248px] p-4">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <Suspense fallback={null}>
              <SidebarContent
                user={user}
                summary={summary}
                collapsed={false}
                onNavigate={() => setMobileNavOpen(false)}
                onNewRecording={() => setNewRecordingOpen(true)}
              />
            </Suspense>
          </SheetContent>
        </Sheet>

        <main className="flex min-w-0 flex-1 flex-col">
          <Topbar
            onToggleSidebar={() => setCollapsed((c) => !c)}
            onOpenMobileNav={() => setMobileNavOpen(true)}
          />
          {/*
            `tabIndex={-1}` so the skip link's jump actually moves focus. Without
            it the browser scrolls to the anchor and leaves focus where it was,
            so the next Tab continues from the top of the sidebar — the exact
            thing the link exists to avoid.
          */}
          <div
            id="main-content"
            tabIndex={-1}
            className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden outline-none"
          >
            {children}
          </div>
        </main>
      </div>

      <NewRecordingDialog open={newRecordingOpen} onOpenChange={setNewRecordingOpen} />
      {/*
        Mounted at the shell so it runs once on arrival anywhere in the app, and
        not on `/record*` — offering to recover a recording while one is being
        made would be absurd.
      */}
      <RecoveryPrompt />
    </div>
  );
}
