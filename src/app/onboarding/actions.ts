"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api/server";
import { SIGN_IN_PATH } from "@/lib/auth/routes";
import { onboardingSchema } from "@/lib/auth/schemas";
import { reportError } from "@/lib/observability/report-error";

export type CompleteOnboardingResult =
  { ok: true } | { ok: false; message: string };

/**
 * Saves the two product defaults and marks onboarding done.
 *
 * A Server Action rather than a `fetch` from the browser, for a reason beyond
 * taste: this runs on the server, so it reaches the API directly with the
 * session cookie attached and the proxy secret it holds — the browser never
 * learns either. It also means the values are re-validated here, on the trust
 * boundary, instead of only in the component that collected them.
 *
 * The API is still the authority: it validates the same shape again and owns
 * the `onboarding_completed_at` stamp, which no client can set.
 */
export async function completeOnboarding(
  input: unknown,
): Promise<CompleteOnboardingResult> {
  const parsed = onboardingSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, message: "Check your answers and try again." };
  }

  let response: Response;
  try {
    response = await apiFetch("/me/onboarding", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (error) {
    reportError(error, {
      feature: "onboarding",
      operation: "save_preferences",
    });
    return {
      ok: false,
      message: "We couldn’t reach Noom. Check your connection and try again.",
    };
  }

  // The session died between loading the flow and finishing it.
  if (response.status === 401) redirect(SIGN_IN_PATH);

  if (!response.ok) {
    return {
      ok: false,
      message:
        response.status === 429
          ? "Too many attempts. Wait a moment and try again."
          : "We couldn't save that. Try again.",
    };
  }

  return { ok: true };
}
