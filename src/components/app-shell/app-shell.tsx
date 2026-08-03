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
      <div className="relative flex min-h-0 flex-1 overflow-hidden rounded-3xl border border-border bg-card shadow-[0_30px_60px_-40px_rgba(10,10,20,0.35)]">
        <aside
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
          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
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
