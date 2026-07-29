import { create } from "zustand";
import { persist } from "zustand/middleware";

interface IntegrationsState {
  puterConnected: boolean;
  setPuterConnected: (connected: boolean) => void;
}

export const useIntegrationsStore = create<IntegrationsState>()(
  persist(
    (set) => ({
      puterConnected: false,
      setPuterConnected: (puterConnected) => set({ puterConnected }),
    }),
    { name: "noom-integrations" }
  )
);
