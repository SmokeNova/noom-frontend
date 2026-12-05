"use client";

import { createContext, useContext } from "react";
import { Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSupportSession } from "@/components/auth/support-session-banner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
  const supportSession = useSupportSession();
  const blockedReason = launcher?.blockedReason ?? null;
  if (supportSession) return null;

  const button = (
    <Button
      {...props}
      onClick={(event) => {
        props.onClick?.(event);
        if (!event.defaultPrevented) launcher?.open();
      }}
      disabled={!launcher || blockedReason !== null || props.disabled}
      title={props.title ?? "New recording"}
      aria-label={props["aria-label"] ?? "New recording"}
    >
      <Circle className="size-2.5 fill-current" strokeWidth={0} />
      {children}
    </Button>
  );

  // Disabled buttons receive no pointer events, so a real tooltip needs a
  // focusable wrapper rather than a `title` attached to the button itself.
  if (blockedReason) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <span
              className="inline-flex cursor-not-allowed"
              tabIndex={0}
              aria-label={blockedReason}
            />
          }
        >
          {button}
        </TooltipTrigger>
        <TooltipContent>{blockedReason}</TooltipContent>
      </Tooltip>
    );
  }

  return button;
}
