"use client";

import { createContext, useContext } from "react";
import { Circle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RecordingLauncherValue {
  open: () => void;
  blockedReason: string | null;
}

export const RecordingLauncherContext = createContext<RecordingLauncherValue | null>(null);

/** A shared launcher used in both the persistent header and the Library hero. */
export function NewRecordingButton({
  children = "New recording",
  ...props
}: React.ComponentProps<typeof Button>) {
  const launcher = useContext(RecordingLauncherContext);
  const blockedReason = launcher?.blockedReason ?? null;

  return (
    <Button
      {...props}
      onClick={(event) => {
        props.onClick?.(event);
        if (!event.defaultPrevented) launcher?.open();
      }}
      disabled={!launcher || blockedReason !== null || props.disabled}
      title={blockedReason ?? props.title ?? "New recording"}
      aria-label={props["aria-label"] ?? "New recording"}
    >
      <Circle className="size-2.5 fill-current" strokeWidth={0} />
      {children}
    </Button>
  );
}
