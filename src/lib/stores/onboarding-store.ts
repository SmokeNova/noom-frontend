import { create } from "zustand";

export type OnboardingPrivacy = "private" | "link";

/** Holds the first answer while the two-route onboarding flow is in progress. */
interface OnboardingState {
  defaultPrivacy: OnboardingPrivacy;
  setDefaultPrivacy: (privacy: OnboardingPrivacy) => void;
}

export const useOnboardingStore = create<OnboardingState>()((set) => ({
  defaultPrivacy: "private",
  setDefaultPrivacy: (defaultPrivacy) => set({ defaultPrivacy }),
}));
