"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { SIGN_IN_PATH } from "@/lib/auth/routes";
import type { Me } from "@/lib/auth/dal";

export const SupportSessionContext = createContext(false);

export function useSupportSession() {
  return useContext(SupportSessionContext);
}

export function SupportSessionBanner({
  name,
  session,
}: {
  name: string;
  session: NonNullable<Me["supportSession"]>;
}) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      window.location.replace(SIGN_IN_PATH);
    }, session.remainingMs);
    return () => window.clearTimeout(timeout);
  }, [session.remainingMs]);

  async function exit() {
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch("/api/auth/support/exit", {
        method: "POST",
        cache: "no-store",
      });
      if (response.ok) {
        window.location.replace(SIGN_IN_PATH);
        return;
      }
    } catch {
      // Keep the banner and let the operator retry.
    }
    setFailed(true);
    setPending(false);
  }

  return (
    <aside
      aria-label="Support session"
      className="border-b border-border bg-primary-soft px-3 py-2 sm:px-5"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 break-words text-sm text-foreground">
          Viewing as <strong>{name}</strong>
          <span className="ml-2 text-muted-foreground">Read-only</span>
        </p>
        <Button
          size="sm"
          variant="outline"
          className="shrink-0"
          disabled={pending}
          onClick={() => void exit()}
        >
          {pending ? "Exiting…" : "Exit support"}
        </Button>
      </div>
      {failed && (
        <p role="alert" className="mt-1 text-sm text-destructive">
          Couldn’t end the support session. Try again.
        </p>
      )}
    </aside>
  );
}
