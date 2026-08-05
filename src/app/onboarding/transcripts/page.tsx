import { requireOnboardingUser } from "@/lib/auth/dal";
import { OnboardingTranscriptsStep } from "@/components/onboarding/transcripts-step";

/**
 * The last onboarding step, and what replaced "Connect your Puter account".
 *
 * The plan's §12 ran the model in the browser on the user's own Puter credits,
 * so this screen had to ask them to go and make a third-party account before
 * transcripts would work at all. Generation moved to the API with the project's
 * key, which removed the account, the popup, the credentials caveat and the
 * "AI features stay off until you connect" footnote. There is one thing left
 * worth asking, and it is a preference rather than a prerequisite: should new
 * recordings be transcribed on their own?
 *
 * A Server Component so `aiEnabled` is known before anything renders — on a
 * deployment with no provider the step asks nothing and simply finishes the
 * flow, rather than offering a switch that could never do anything.
 */
export default async function OnboardingTranscriptsPage() {
  const me = await requireOnboardingUser();

  return <OnboardingTranscriptsStep aiEnabled={me.aiEnabled} />;
}
