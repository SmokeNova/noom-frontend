"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { useThemeStore } from "@/lib/stores/theme-store";
import { contrastForeground, rgba } from "@/lib/color";

export function PrimaryColorProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const primaryColor = useThemeStore((s) => s.primaryColor);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const root = document.documentElement;
    const isDark = resolvedTheme === "dark";
    root.style.setProperty("--primary", primaryColor);
    root.style.setProperty("--primary-foreground", contrastForeground(primaryColor));
    root.style.setProperty("--primary-soft", rgba(primaryColor, isDark ? 0.2 : 0.11));
  }, [primaryColor, resolvedTheme]);

  return <>{children}</>;
}
