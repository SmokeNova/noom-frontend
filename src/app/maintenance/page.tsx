import type { Metadata } from "next";
import { Construction } from "lucide-react";
import { StatusPage, StatusScreen } from "@/components/status/status-screen";

export const metadata: Metadata = {
  title: "Temporarily unavailable",
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <StatusPage>
      <StatusScreen
        icon={Construction}
        code="Status · maintenance"
        title="Noom is taking a quick pause."
        body="We’re carrying out a little maintenance right now. Your recordings are safe, and Noom will be back shortly."
        note="This page will refresh automatically when maintenance is complete."
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 font-mono text-xs font-bold tracking-[0.08em] text-muted-foreground uppercase">
            <span
              className="size-2 animate-pulse rounded-full bg-primary"
              aria-hidden
            />
            Maintenance in progress
          </span>
        }
      />
    </StatusPage>
  );
}
