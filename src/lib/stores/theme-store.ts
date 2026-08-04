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

/**
 * Shared with `theme-script.ts`, which reads this same entry from a `<head>`
 * script so the saved colour is painted before React hydrates.
 */
export const THEME_STORAGE_KEY = "noom-theme";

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
    { name: THEME_STORAGE_KEY }
  )
);
