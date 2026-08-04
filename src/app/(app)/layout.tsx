import { AppShell } from "@/components/app-shell/app-shell";
import { getMyVideos } from "@/lib/api/videos";
import { toAppUser } from "@/lib/auth/app-user";
import { requireOnboardedUser } from "@/lib/auth/dal";
import { toLibrarySummary } from "@/lib/library-summary";

/**
 * The gate for the app proper (`/library`, `/settings`).
 *
 * `proxy.ts` already turns most signed-out visits around before they reach
 * here, but that check only sees whether a cookie exists. This one asks the API
 * whether the session behind it is real, which is the check that matters — and
 * because it lives in the layout, every route in this group inherits it rather
 * than each page remembering to.
 *
 * It also redirects anyone who has not finished onboarding, so "have they done
 * it?" is answered from the database in exactly one place.
 */
/**
 * Nothing under here can be prerendered — every render depends on whose session
 * cookie arrived. Saying so is what keeps `next build` from trying (and, in CI,
 * from failing on an environment it deliberately does not have).
 */
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await requireOnboardedUser();

  /**
   * The sidebar's counts and quota meter come from here rather than from the
   * page, so they are correct on `/settings` too. Both calls are memoized for
   * the render, so the library page below reuses this exact list instead of
   * asking again.
   */
  const videos = await getMyVideos();

  return (
    <AppShell user={toAppUser(me)} summary={toLibrarySummary(me, videos)}>
      {children}
    </AppShell>
  );
}
