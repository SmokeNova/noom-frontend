"use client";

import { useMemo, useState } from "react";
import { AppHeader } from "@/components/app-shell/app-header";
import { RecordingLauncherContext } from "@/components/app-shell/new-recording-button";
import { NewRecordingDialog } from "@/components/recorder/new-recording-dialog";
import { RecoveryPrompt } from "@/components/recorder/recovery-prompt";
import type { AppUser } from "@/lib/auth/app-user";
import { recordingBlockedReason, type LibrarySummary } from "@/lib/library-summary";

export function AppShell({
  user,
  summary,
  children,
}: {
  user: AppUser;
  summary: LibrarySummary;
  children: React.ReactNode;
}) {
  const [newRecordingOpen, setNewRecordingOpen] = useState(false);
  const launcher = useMemo(
    () => ({
      open: () => setNewRecordingOpen(true),
      blockedReason: recordingBlockedReason(summary),
    }),
    [summary],
  );

  return (
    <RecordingLauncherContext.Provider value={launcher}>
      <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-background p-2.5 text-foreground sm:p-4">
        <a
          href="#main-content"
          className="sr-only rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50"
        >
          Skip to content
        </a>

        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-[0_30px_60px_-40px_rgba(10,10,20,0.35)]">
          <AppHeader user={user} summary={summary} />
          <main
            id="main-content"
            tabIndex={-1}
            className="scrollbar-thin min-h-0 flex-1 overflow-y-auto overflow-x-hidden outline-none"
          >
            {children}
          </main>
        </div>

        <NewRecordingDialog open={newRecordingOpen} onOpenChange={setNewRecordingOpen} />
        <RecoveryPrompt />
      </div>
    </RecordingLauncherContext.Provider>
  );
}
