"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { contrastForeground, rgba, SOFT_ALPHA } from "@/lib/color";
import { DEFAULT_PRIMARY } from "@/lib/stores/theme-store";

/**
 * Applies the single canonical Noom colour to the semantic theme tokens.
 * Components never depend on the hex value directly, preserving the existing
 * light/dark theme system and making a future brand-colour change centralized.
 */
export function PrimaryColorProvider({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!resolvedTheme) return;

    const root = document.documentElement;
    root.style.setProperty("--primary", DEFAULT_PRIMARY);
    root.style.setProperty("--primary-foreground", contrastForeground(DEFAULT_PRIMARY));
    root.style.setProperty(
      "--primary-soft",
      rgba(DEFAULT_PRIMARY, resolvedTheme === "dark" ? SOFT_ALPHA.dark : SOFT_ALPHA.light),
    );
  }, [resolvedTheme]);

  return <>{children}</>;
}
