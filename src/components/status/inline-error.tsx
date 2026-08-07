"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorDigest, useIsOnline } from "@/components/status/connection-note";

/**
 * The error state for a panel that failed inside a page that did not.
 *
 * Distinct from `StatusScreen` on purpose. That one replaces the page and comes
 * with its own header, because the alternative is a blank document; this one
 * sits in the space the content would have taken, keeps the sidebar and the
 * quota meter alive around it, and offers the one action that might help. A
 * library that cannot load its videos is still a library you can record into.
 */
export function InlineError({
  title = "This didn’t load.",
  description,
  digest,
  onRetry,
  action,
}: {
  title?: string;
  description?: React.ReactNode;
  digest?: string;
  /** Usually `unstable_retry` from an `error.tsx`. */
  onRetry?: () => void;
  /** An extra way out, for when retrying is not the likely fix. */
  action?: React.ReactNode;
}) {
  const online = useIsOnline();

  return (
    <div
      role="alert"
      className="m-5 flex flex-col items-center gap-4 rounded-3xl border border-border bg-card px-6 py-12 text-center sm:m-7"
    >
      <div className="flex size-14 items-center justify-center rounded-full bg-destructive-soft text-destructive">
        <TriangleAlert className="size-6" strokeWidth={2} aria-hidden />
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <span className="text-[19px] font-extrabold tracking-tight">{title}</span>
        <p className="max-w-[46ch] text-[13.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
          {description ??
            (online
              ? "We couldn’t reach the server. It may just be waking up — try again in a moment."
              : "Your browser says there’s no connection. This will work again once you’re back online.")}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2.5">
        {onRetry && (
          <Button size="lg" onClick={() => onRetry()}>
            <RefreshCw aria-hidden />
            Try again
          </Button>
        )}
        {action}
      </div>

      <ErrorDigest digest={digest} />
    </div>
  );
}
