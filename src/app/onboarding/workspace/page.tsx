import { OnboardingVisibilityStep } from "@/components/onboarding/visibility-step";
import { requireOnboardingUser } from "@/lib/auth/dal";
import { onboardingVisibilityFrom } from "@/lib/onboarding";

/**
 * The first answer is carried in the URL between the two onboarding routes.
 * That makes reloads and Back navigation deterministic without persisting an
 * unfinished preference to the account.
 */
export default async function OnboardingWorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ visibility?: string | string[] }>;
}) {
  const { visibility } = await searchParams;
  const initialVisibility = onboardingVisibilityFrom(visibility);
  const me = await requireOnboardingUser();

  return (
    <OnboardingVisibilityStep
      initialVisibility={initialVisibility}
      aiEnabled={me.aiEnabled}
    />
  );
}
