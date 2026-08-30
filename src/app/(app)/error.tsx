"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { InlineError } from "@/components/status/inline-error";
import { reportError } from "@/lib/observability/report-error";

/**
 * A page under `/library` or `/settings` that failed — with the shell around it
 * still standing.
 *
 * This boundary is *inside* `(app)/layout.tsx`, which is exactly what makes it
 * useful and exactly what limits it. The header survives, so a library page
 * that could not read its recordings still has working navigation and account
 * controls. What it cannot catch is
 * the layout's own `getMe()` failing — a boundary never wraps the layout in its
 * own segment — and that is what `app/error.tsx` one level up is for.
 */
export default function AppError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    reportError(error, {
      feature: "app",
      operation: "protected_error_boundary",
    });
  }, [error]);

  return (
    <InlineError
      title="We couldn’t load this."
      digest={error.digest}
      onRetry={unstable_retry}
      action={
        <Button
          variant="outline"
          size="lg"
          nativeButton={false}
          render={<Link href="/library" />}
        >
          Back to library
        </Button>
      }
    />
  );
}
