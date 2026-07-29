"use client";

import { PRIMARY_PRESETS, useThemeStore } from "@/lib/stores/theme-store";
import { cn } from "@/lib/utils";
import { useIsClient } from "@/hooks/use-is-client";

export function PrimaryColorSwatches({ className }: { className?: string }) {
  const primaryColor = useThemeStore((s) => s.primaryColor);
  const setPrimaryColor = useThemeStore((s) => s.setPrimaryColor);
  const isClient = useIsClient();

  return (
    <div className={cn("flex items-center gap-[5px]", className)}>
      {PRIMARY_PRESETS.map((preset) => {
        const active = isClient && primaryColor.toLowerCase() === preset.hex.toLowerCase();
        return (
          <button
            key={preset.hex}
            type="button"
            title={preset.name}
            onClick={() => setPrimaryColor(preset.hex)}
            className="size-5 rounded-full border-2 border-card transition-shadow"
            style={{
              background: preset.hex,
              boxShadow: active ? `0 0 0 2px ${preset.hex}` : "0 0 0 2px transparent",
            }}
          />
        );
      })}
    </div>
  );
}
