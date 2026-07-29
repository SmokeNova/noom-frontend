import { create } from "zustand";

export type OnboardingRole = "Founder" | "Designer" | "Engineer" | "Marketer" | "Something else";
export type OnboardingPrivacy = "private" | "link";

interface OnboardingState {
  name: string;
  role: OnboardingRole;
  workspaceName: string;
  defaultPrivacy: OnboardingPrivacy;
  setName: (name: string) => void;
  setRole: (role: OnboardingRole) => void;
  setWorkspaceName: (name: string) => void;
  setDefaultPrivacy: (privacy: OnboardingPrivacy) => void;
}

export const useOnboardingStore = create<OnboardingState>()((set) => ({
  name: "",
  role: "Founder",
  workspaceName: "",
  defaultPrivacy: "private",
  setName: (name) => set({ name }),
  setRole: (role) => set({ role }),
  setWorkspaceName: (workspaceName) => set({ workspaceName }),
  setDefaultPrivacy: (defaultPrivacy) => set({ defaultPrivacy }),
}));
