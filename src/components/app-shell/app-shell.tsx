"use client";

import { useMemo, useState } from "react";
import { AppHeader } from "@/components/app-shell/app-header";
import { RecordingLauncherContext } from "@/components/app-shell/new-recording-button";
import { NewRecordingDialog } from "@/components/recorder/new-recording-dialog";
import { RecoveryPrompt } from "@/components/recorder/recovery-prompt";
import {
  SupportSessionBanner,
  SupportSessionContext,
} from "@/components/auth/support-session-banner";
import { toAppUser } from "@/lib/auth/app-user";
import type { Me } from "@/lib/auth/dal";
import { toLibrarySummary, recordingBlockedReason } from "@/lib/library-summary";
import { useMe } from "@/lib/queries/use-me";
import { useRecorderStore } from "@/lib/stores/recorder-store";

export function AppShell({
  initialMe,
  children,
}: {
  initialMe: Me;
  children: React.ReactNode;
}) {
  const { data: me = initialMe } = useMe(initialMe);
  const user = toAppUser(me);
  const supportSession = initialMe.supportSession;
  const summary = toLibrarySummary(me);
  const hasActiveRecording = useRecorderStore(
    (state) =>
      state.phase === "recording" ||
      state.phase === "paused" ||
      state.displayStream !== null,
  );
  const [newRecordingOpen, setNewRecordingOpen] = useState(false);
  const launcher = useMemo(
    () => ({
      open: () => setNewRecordingOpen(true),
      blockedReason: recordingBlockedReason(summary, hasActiveRecording),
    }),
    [summary, hasActiveRecording],
  );

  return (
    <RecordingLauncherContext.Provider value={launcher}>
      <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50"
        >
          Skip to content
        </a>

        <SupportSessionContext.Provider value={Boolean(supportSession)}>
          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
            {supportSession && (
              <SupportSessionBanner name={user.name} session={supportSession} />
            )}
            <AppHeader user={user} summary={summary} />
            <main
              id="main-content"
              tabIndex={-1}
              className="scrollbar-thin min-h-0 flex-1 overflow-y-auto overflow-x-hidden outline-none"
            >
              {children}
            </main>
          </div>
        </SupportSessionContext.Provider>

        {!supportSession && (
          <>
            <NewRecordingDialog open={newRecordingOpen} onOpenChange={setNewRecordingOpen} />
            <RecoveryPrompt />
          </>
        )}
      </div>
    </RecordingLauncherContext.Provider>
  );
}
