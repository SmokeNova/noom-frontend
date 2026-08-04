import { requireOnboardedUser } from "@/lib/auth/dal";

/**
 * The wrapper for `/record/processing`, the one screen the recorder still owns.
 *
 * There is no `/record` page any more: capture happens under the banner in the
 * root layout, wherever the user already was. What is left is the screen you
 * land on *after* a take, where a title is chosen and the upload runs — a
 * focused, chrome-free step with no sidebar and no topbar, which is why it is
 * still its own route group rather than a page inside `(app)`.
 *
 * Signed-in-only, checked here so the page below inherits it.
 */
/** Session-dependent, so never static — see the note in `(app)/layout.tsx`. */
export const dynamic = "force-dynamic";

export default async function RecordLayout({ children }: { children: React.ReactNode }) {
  await requireOnboardedUser();

  return <div className="min-h-dvh bg-background">{children}</div>;
}
