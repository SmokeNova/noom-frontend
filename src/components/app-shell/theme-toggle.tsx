"use client";

import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useIsClient } from "@/hooks/use-is-client";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isClient = useIsClient();

  const isDark = isClient && resolvedTheme === "dark";

  return (
    <Button
      variant="outline"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      title={isDark ? "Switch to light" : "Switch to dark"}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={cn(
        "relative h-[30px] w-[58px] flex-none rounded-full bg-muted p-[3px] hover:bg-muted",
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
    </Button>
  );
}
