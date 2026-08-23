import { redirect } from "next/navigation";
import { OnboardingTranscriptsStep } from "@/components/onboarding/transcripts-step";
import { requireOnboardingUser } from "@/lib/auth/dal";
import { onboardingVisibilityFrom } from "@/lib/onboarding";

export default async function OnboardingTranscriptsPage({
  searchParams,
}: {
  searchParams: Promise<{ visibility?: string | string[] }>;
}) {
  const { visibility } = await searchParams;
  const defaultVisibility = onboardingVisibilityFrom(visibility);
  const me = await requireOnboardingUser();

  if (!me.aiEnabled) {
    redirect(`/onboarding/workspace?visibility=${defaultVisibility}`);
  }

  return <OnboardingTranscriptsStep defaultVisibility={defaultVisibility} />;
}
