import { redirect } from "next/navigation";

/** Compatibility for verification links generated before the OTP rollout. */
export default async function LegacyEmailVerifiedPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  redirect(error ? "/verify-email" : "/login?verified=1");
}
