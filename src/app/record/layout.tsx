import { requireOnboardedUser } from "@/lib/auth/dal";
import { TranscriptPreferenceProvider } from "@/components/recorder/transcript-preference";
import { RecordingFoldersProvider } from "@/components/recorder/recording-folders";
import { flattenFolders, getMyFolders } from "@/lib/api/videos";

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
  /**
   * The folder tree comes along with the session read, so the save screen can
   * offer a destination before the upload starts rather than making the user
   * save first and move afterwards. Tolerant, like every other read of it: a
   * picker that could not load is a missing convenience, and refusing to show
   * the screen that saves a five-minute recording over it would be absurd.
   */
  const [me, tree] = await Promise.all([
    requireOnboardedUser(),
    getMyFolders().catch(() => ({ folders: [], maxFolders: 0 })),
  ]);

  return (
    <div className="min-h-dvh bg-background">
      {/*
        The quota is part of the condition, not a failure to discover later.
        Without it, an account with nothing left still spends ~15 s of the
        user's machine extracting audio and then uploads 1.2 MB to be told 403
        — a cost paid on the save screen, where nothing can be done about it.
      */}
      <TranscriptPreferenceProvider
        enabled={
          me.aiEnabled &&
          me.profile.transcriptsEnabled &&
          me.usage.transcriptCount < me.usage.maxTranscripts
        }
      >
        <RecordingFoldersProvider folders={flattenFolders(tree.folders)}>
          {children}
        </RecordingFoldersProvider>
      </TranscriptPreferenceProvider>
    </div>
  );
}
