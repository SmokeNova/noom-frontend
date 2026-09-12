export type OnboardingVisibility = "private" | "link";

/** Invalid, repeated, or absent URL state safely falls back to private. */
export function onboardingVisibilityFrom(
  value: string | string[] | undefined,
): OnboardingVisibility {
  return value === "link" ? "link" : "private";
}
