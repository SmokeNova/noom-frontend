import type { Metadata } from "next";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { OnboardingProgress } from "@/components/onboarding/onboarding-progress";
import { requireOnboardingUser } from "@/lib/auth/dal";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const me = await requireOnboardingUser();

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
