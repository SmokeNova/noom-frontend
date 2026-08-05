import { requireOnboardedUser } from "@/lib/auth/dal";
import { TranscriptPreferenceProvider } from "@/components/recorder/transcript-preference";

/**
 * The wrapper for `/record/processing`, the one screen the recorder still owns.
 *
 * There is no `/record` page any more: capture happens under the banner in the
 * root layout, wherever the user already was. What is left is the screen you
 * land on *after* a take, where a title is chosen and the upload runs — a
 * focused, chrome-free step with no sidebar and no topbar, which is why it is
 * still its own route group rather than a page inside `(app)`.
 *
 * Signed-in-only, checked here so the page below inherits it. The same `/me`
 * read supplies the transcript preference, which the save step needs and which
 * lives on the profile row rather than in this browser — one call, because it
 * was being made anyway.
 */
/** Session-dependent, so never static — see the note in `(app)/layout.tsx`. */
export const dynamic = "force-dynamic";

export default async function RecordLayout({ children }: { children: React.ReactNode }) {
  const me = await requireOnboardedUser();

  return (
    <div className="min-h-dvh bg-background">
      <TranscriptPreferenceProvider
        enabled={me.aiEnabled && me.profile.transcriptsEnabled}
      >
        {children}
      </TranscriptPreferenceProvider>
    </div>
  );
}
