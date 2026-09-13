import { AppShell } from "@/components/app-shell/app-shell";
import { requireOnboardedUser } from "@/lib/auth/dal";

export const dynamic = "force-dynamic";

/** Authenticates the app once and supplies the persistent header's small DTOs. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const me = await requireOnboardedUser();

  return <AppShell initialMe={me}>{children}</AppShell>;
}
