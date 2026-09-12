"use client";

import { useEffect } from "react";
import { PlugZap, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorDigest, useIsOnline } from "@/components/status/connection-note";
import { StatusPage, StatusScreen } from "@/components/status/status-screen";
import { reportError } from "@/lib/observability/report-error";

/**
 * A share link that reached us and then broke.
 *
 * Its own boundary rather than the root one because the audience is different
 * and so is every useful action: whoever opened this may have no account, has
 * never seen the app, and was sent a link by somebody they know. "Go to your
 * library" is meaningless to them; "try again, and if it keeps failing tell the
 * person who sent it" is not.
 *
 * A *missing* video is not this screen — that is `not-found.tsx`, and it says
 * nothing about which of three reasons applies (§9.4). This one only renders
 * when something genuinely went wrong on our side, so it is free to say so.
 */
export default function WatchError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  const online = useIsOnline();

  useEffect(() => {
    reportError(error, { feature: "watch", operation: "error_boundary" });
  }, [error]);

  return (
    <StatusPage>
      <StatusScreen
        tone="danger"
        icon={online ? PlugZap : WifiOff}
        code={online ? "Error · unreachable" : "Error · offline"}
        title={online ? "This recording wouldn’t load." : "You’re offline."}
        body={
          online
            ? "Something went wrong while opening this recording. Try again."
            : "Your browser says there’s no connection. The link will still work once you’re back online."
        }
        note={
          <>
            {online && "If it keeps failing, let whoever shared it know. "}
            <ErrorDigest digest={error.digest} />
          </>
        }
        actions={
          <Button size="xl" onClick={() => unstable_retry()}>
            Try again
          </Button>
        }
      />
    </StatusPage>
  );
}
