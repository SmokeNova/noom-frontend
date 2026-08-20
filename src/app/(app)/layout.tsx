import { AppShell } from "@/components/app-shell/app-shell";
import { toAppUser } from "@/lib/auth/app-user";
import { requireOnboardedUser } from "@/lib/auth/dal";
import { toLibrarySummary } from "@/lib/library-summary";

export const dynamic = "force-dynamic";

/** Authenticates the app once and supplies the persistent header's small DTOs. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await requireOnboardedUser();

  return (
    <AppShell user={toAppUser(me)} summary={toLibrarySummary(me)}>
      {children}
    </AppShell>
  );
}
