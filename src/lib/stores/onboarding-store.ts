import { create } from "zustand";

export type OnboardingRole = "Founder" | "Designer" | "Engineer" | "Marketer" | "Something else";
export type OnboardingPrivacy = "private" | "link";

/**
 * The three onboarding steps are three routes, so the answers have to live
 * somewhere outside them. In memory is right: they are submitted at the end of
 * the flow and belong to the account from then on, so persisting a copy to
 * localStorage would only create a second, staler answer.
 *
 * `name` starts as `null` rather than `""` to mean *nothing typed yet*. That is
 * what lets the field show a value derived from the account
 * (`onboarding-defaults.tsx`) without an effect racing the first keystroke —
 * and what lets a field the user deliberately cleared stay cleared.
 *
 * `workspaceName` was here too, and is gone: Noom is single-user, so the name
 * was collected, stored and rendered by nothing.
 */
interface OnboardingState {
  name: string | null;
  role: OnboardingRole;
  defaultPrivacy: OnboardingPrivacy;
  setName: (name: string) => void;
  setRole: (role: OnboardingRole) => void;
  setDefaultPrivacy: (privacy: OnboardingPrivacy) => void;
}

export const useOnboardingStore = create<OnboardingState>()((set) => ({
  name: null,
  role: "Founder",
  defaultPrivacy: "private",
  setName: (name) => set({ name }),
  setRole: (role) => set({ role }),
  setDefaultPrivacy: (defaultPrivacy) => set({ defaultPrivacy }),
}));
