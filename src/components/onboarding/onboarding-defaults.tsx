"use client";

import { createContext, useContext, useMemo } from "react";

/**
 * The values onboarding starts from, derived on the server from the account and
 * handed down through the layout.
 *
 * A context rather than seeding the Zustand store in an effect, because seeding
 * in an effect means the field renders empty for one frame and then fills —
 * and, worse, races anything the user typed in that frame. Here the store holds
 * only what was actually typed (`null` until then) and the field falls back to
 * these, so there is no moment where the two disagree.
 */
export interface OnboardingDefaults {
  /** From `profile.displayName` or the name given at sign-up. */
  name: string;
}

const OnboardingDefaultsContext = createContext<OnboardingDefaults | null>(null);

export function OnboardingDefaultsProvider({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  const value = useMemo<OnboardingDefaults>(() => ({ name }), [name]);

  return (
    <OnboardingDefaultsContext.Provider value={value}>
      {children}
    </OnboardingDefaultsContext.Provider>
  );
}

export function useOnboardingDefaults(): OnboardingDefaults {
  const value = useContext(OnboardingDefaultsContext);

  if (!value) {
    throw new Error("useOnboardingDefaults must be used inside the onboarding layout");
  }

  return value;
}
