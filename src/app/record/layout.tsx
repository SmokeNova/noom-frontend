import { RecordShell } from "@/components/recorder/record-shell";
import { requireOnboardedUser } from "@/lib/auth/dal";

/**
 * Recording is signed-in-only, so this layout runs the same server-side check
 * as the `(app)` group. It is its own route group because the recorder is a
 * focused, chrome-free flow — no sidebar, no topbar — not because it is any
 * less protected.
 */
/** Session-dependent, so never static — see the note in `(app)/layout.tsx`. */
export const dynamic = "force-dynamic";

export default async function RecordLayout({ children }: { children: React.ReactNode }) {
  await requireOnboardedUser();

  return <RecordShell>{children}</RecordShell>;
}
