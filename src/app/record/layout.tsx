import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireOnboardedUser } from "@/lib/auth/dal";
import { SIGNED_IN_HOME } from "@/lib/auth/routes";
import { TranscriptPreferenceProvider } from "@/components/recorder/transcript-preference";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Authenticated, focused save flow after capture finishes. */
export default async function RecordLayout({ children }: { children: React.ReactNode }) {
  const me = await requireOnboardedUser();
  if (me.supportSession) redirect(SIGNED_IN_HOME);

  return (
    <div className="min-h-dvh bg-background">
      <TranscriptPreferenceProvider
        enabled={
          me.aiEnabled &&
          me.profile.transcriptsEnabled &&
          me.usage.transcriptCount < me.usage.maxTranscripts
        }
      >
        {children}
      </TranscriptPreferenceProvider>
    </div>
  );
}
