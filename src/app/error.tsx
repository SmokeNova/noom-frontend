"use client";

import Link from "next/link";
import { useEffect } from "react";
import { PlugZap, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorDigest, useIsOnline } from "@/components/status/connection-note";
import { StatusPage, StatusScreen } from "@/components/status/status-screen";
import { reportError } from "@/lib/observability/report-error";

/**
 * The root error boundary, and the one that closes the gap this app shipped
 * with: **`error.tsx` does not wrap the layout in its own segment.**
 *
 * Every protected route's layout awaits `requireOnboardedUser()` → `getMe()`, so
 * a dropped connection threw out of `(app)/layout.tsx` — above `(app)/error.tsx`
 * and with no boundary between it and the root. React unwound the whole tree and
 * the page was replaced by a crash: the dev overlay locally, a bare "Application
 * error" in production. This file sits one segment up, which is the level that
 * catches it.
 *
 * The copy does not claim to know what broke, because it cannot: Next.js
 * replaces a Server Component's error message with a generic one in production
 * so a stack trace never reaches the browser. What it *can* know is whether this
 * machine is online, and that is the difference between advice worth giving and
 * a shrug — so the offline case gets its own screen and everything else says
 * "this is on us, try again".
 */
export default function RootError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  const online = useIsOnline();

  useEffect(() => {
    // The digest is what ties this screen to a line in the server log; the
    // message is only useful in development, where Next leaves it intact.
    reportError(error, { feature: "app", operation: "root_error_boundary" });
  }, [error]);

  return (
    <StatusPage
      action={
        <Button
          variant="outline"
          size="sm"
          className="h-9.5 px-4"
          onClick={() => unstable_retry()}
        >
          Try again
        </Button>
      }
    >
      <StatusScreen
        tone="danger"
        icon={online ? PlugZap : WifiOff}
        code={online ? "Error · unreachable" : "Error · offline"}
        title={online ? "We couldn’t reach Noom." : "You’re offline."}
        body={
          online
            ? "Noom couldn’t load your account. Try again in a moment."
            : "Your browser says there’s no connection. Nothing is lost; the page will work again once you’re back."
        }
        note={<ErrorDigest digest={error.digest} />}
        actions={
          <>
            <Button size="xl" onClick={() => unstable_retry()}>
              Try again
            </Button>
            <Button
              variant="outline"
              size="xl"
              nativeButton={false}
              render={<Link href="/" />}
            >
              Go to the home page
            </Button>
          </>
        }
      />
    </StatusPage>
  );
}
