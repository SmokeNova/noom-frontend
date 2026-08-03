import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { OnboardingDefaultsProvider } from "@/components/onboarding/onboarding-defaults";
import { OnboardingProgress } from "@/components/onboarding/onboarding-progress";
import { requireOnboardingUser } from "@/lib/auth/dal";

/**
 * Onboarding needs a session — it writes to the signed-in user's profile — and
 * sends anyone who has already finished it to their library. That second half
 * is the point of the whole feature: without it, every sign-in would land back
 * on "First, who are you?".
 */
/** Session-dependent, so never static — see the note in `(app)/layout.tsx`. */
export const dynamic = "force-dynamic";

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const me = await requireOnboardingUser();
  const suggestedName = me.profile.displayName ?? me.user.name;

  return (
    <div className="flex min-h-dvh items-start justify-center bg-muted/40 px-4 py-8 sm:items-center sm:py-10">
      <div className="flex w-full max-w-[620px] flex-col gap-6 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <BrandMark size={30} />
          <BrandWordmark />
        </div>
        <OnboardingProgress />
        <OnboardingDefaultsProvider name={suggestedName}>{children}</OnboardingDefaultsProvider>
      </div>
    </div>
  );
}
