import { create } from "zustand";
import { persist } from "zustand/middleware";

export const PRIMARY_PRESETS = [
  { name: "Indigo", hex: "#5B4BFF" },
  { name: "Pink", hex: "#FF3D71" },
  { name: "Green", hex: "#00A97F" },
  { name: "Amber", hex: "#F08A24" },
  { name: "Cyan", hex: "#0AA2E8" },
] as const;

export const DEFAULT_PRIMARY = PRIMARY_PRESETS[0].hex;

interface ThemeStoreState {
  primaryColor: string;
  setPrimaryColor: (hex: string) => void;
}

export const useThemeStore = create<ThemeStoreState>()(
  persist(
    (set) => ({
      primaryColor: DEFAULT_PRIMARY,
      setPrimaryColor: (hex) => set({ primaryColor: hex }),
    }),
    { name: "noom-theme" }
  )
);
