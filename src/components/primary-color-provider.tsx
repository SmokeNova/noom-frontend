"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { useThemeStore } from "@/lib/stores/theme-store";
import { contrastForeground, rgba, SOFT_ALPHA } from "@/lib/color";

export function PrimaryColorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const primaryColor = useThemeStore((s) => s.primaryColor);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    /**
     * `resolvedTheme` is `undefined` until next-themes has read storage, and on
     * a dark-mode reload treating that as light would repaint `--primary-soft`
     * lighter for a frame — reintroducing, in one token, the flicker the head
     * script in `theme-script.ts` exists to remove. Whatever that script wrote
     * is already right, so the honest move is to wait.
     */
    if (!resolvedTheme) return;

    const root = document.documentElement;
    root.style.setProperty("--primary", primaryColor);
    root.style.setProperty("--primary-foreground", contrastForeground(primaryColor));
    root.style.setProperty(
      "--primary-soft",
      rgba(primaryColor, resolvedTheme === "dark" ? SOFT_ALPHA.dark : SOFT_ALPHA.light),
    );
  }, [primaryColor, resolvedTheme]);

  return <>{children}</>;
}
