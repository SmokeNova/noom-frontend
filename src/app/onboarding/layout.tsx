import type { Metadata } from "next";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { OnboardingProgress } from "@/components/onboarding/onboarding-progress";
import { SupportSessionBanner } from "@/components/auth/support-session-banner";
import { requireOnboardingUser } from "@/lib/auth/dal";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const me = await requireOnboardingUser();

  if (me.supportSession) {
    return (
      <main className="min-h-dvh bg-background">
        <SupportSessionBanner
          name={me.profile.displayName ?? me.user.name}
          session={me.supportSession}
        />
        <div className="mx-auto max-w-md px-6 py-16 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">Setup is still pending</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            The customer needs to finish setting up Noom before their library is available.
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-dvh items-start justify-center bg-muted/40 px-4 py-8 sm:items-center sm:py-10">
      <div className="flex w-full max-w-[620px] flex-col gap-6 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <BrandMark size={30} />
          <BrandWordmark />
        </div>
        <OnboardingProgress aiEnabled={me.aiEnabled} />
        {children}
      </div>
    </div>
  );
}
