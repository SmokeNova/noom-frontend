"use client";

import { useEffect, useState } from "react";

/**
 * Whether the browser believes it has a connection.
 *
 * This exists because the error boundaries cannot ask the server what went
 * wrong. Next.js replaces a Server Component's error message with a generic one
 * plus a digest in production — deliberately, so a stack trace or a connection
 * string never reaches the page — so `error.message` says nothing a boundary can
 * branch on. The one thing that *is* knowable on this side is whether this
 * machine is online, and that happens to separate the two cases a person can act
 * on: reconnect, or wait.
 *
 * `navigator.onLine` is famously weak — it means "there is a network interface",
 * not "the internet works" — which is why it is only ever used to *add* a line,
 * never to decide what the page says. False is trustworthy (nothing will
 * succeed); true means little.
 */
export function useIsOnline(): boolean {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  return online;
}

/**
 * The digest Next.js attaches to a server error, shown only when there is one.
 *
 * It is the single string that connects what the user saw to a line in the
 * server log, and it is the thing a person can paste into a message that makes
 * the report actionable. Rendered in mono and quietly, because it is for the
 * one conversation in a hundred that needs it.
 */
export function ErrorDigest({ digest }: { digest?: string }) {
  if (!digest) return null;

  return (
    <span className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground">
      Reference {digest}
    </span>
  );
}
