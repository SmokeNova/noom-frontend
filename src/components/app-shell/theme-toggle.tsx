"use client";

import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsClient } from "@/hooks/use-is-client";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isClient = useIsClient();

  const isDark = isClient && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      title={isDark ? "Switch to light" : "Switch to dark"}
      className={cn(
        "relative flex h-[30px] w-[58px] flex-none items-center rounded-full border border-border bg-muted p-[3px] transition-colors",
        isDark ? "justify-end" : "justify-start"
      )}
    >
      <span className="flex size-[22px] items-center justify-center rounded-full bg-card shadow-sm transition-transform">
        <Sun
          className={cn(
            "absolute size-[13px] text-primary transition-opacity",
            isDark ? "opacity-0" : "opacity-100"
          )}
        />
        <Moon
          className={cn(
            "absolute size-[13px] text-primary transition-opacity",
            isDark ? "opacity-100" : "opacity-0"
          )}
        />
      </span>
    </button>
  );
}
