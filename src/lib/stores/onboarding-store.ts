import { create } from "zustand";

export type OnboardingRole = "Founder" | "Designer" | "Engineer" | "Marketer" | "Something else";
export type OnboardingPrivacy = "private" | "link";

/**
 * The three onboarding steps are three routes, so the answers have to live
 * somewhere outside them. In memory is right: they are submitted at the end of
 * the flow and belong to the account from then on, so persisting a copy to
 * localStorage would only create a second, staler answer.
 *
 * `name` and `workspaceName` start as `null` rather than `""` to mean *nothing
 * typed yet*. That is what lets the fields show a value derived from the
 * account (`onboarding-defaults.tsx`) without an effect racing the first
 * keystroke — and what lets a field the user deliberately cleared stay cleared.
 */
interface OnboardingState {
  name: string | null;
  role: OnboardingRole;
  workspaceName: string | null;
  defaultPrivacy: OnboardingPrivacy;
  setName: (name: string) => void;
  setRole: (role: OnboardingRole) => void;
  setWorkspaceName: (name: string) => void;
  setDefaultPrivacy: (privacy: OnboardingPrivacy) => void;
}

export const useOnboardingStore = create<OnboardingState>()((set) => ({
  name: null,
  role: "Founder",
  workspaceName: null,
  defaultPrivacy: "private",
  setName: (name) => set({ name }),
  setRole: (role) => set({ role }),
  setWorkspaceName: (workspaceName) => set({ workspaceName }),
  setDefaultPrivacy: (defaultPrivacy) => set({ defaultPrivacy }),
}));
