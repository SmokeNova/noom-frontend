"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AuthScreen } from "@/components/auth/auth-screen";
import { Button } from "@/components/ui/button";
import { SIGNED_IN_HOME } from "@/lib/auth/routes";

const messages = {
  loading: {
    title: "Opening Noom",
    detail: "Starting your read-only support session…",
  },
  invalid: {
    title: "This link can’t be used",
    detail: "The link is missing, expired, or already used. Create a new link in Photon Fox.",
  },
  signedIn: {
    title: "Noom is already signed in",
    detail: "Copy a sign-in link from Photon Fox and open it in a private window to keep this login.",
  },
  unavailable: {
    title: "Support sign-in is unavailable",
    detail: "Create a new link in Photon Fox when Noom is available again.",
  },
} as const;

export function SupportSignInScreen() {
  const started = useRef(false);
  const inFlight = useRef(false);
  const [status, setStatus] = useState<keyof typeof messages>("loading");

  useEffect(() => {
    async function redeem(code: string) {
      inFlight.current = true;
      setStatus("loading");
      try {
        const response = await fetch("/api/auth/support/redeem", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
          cache: "no-store",
        });

        if (response.ok) {
          window.location.replace(SIGNED_IN_HOME);
        } else if (response.status === 409) {
          setStatus("signedIn");
        } else if (response.status === 400 || response.status === 401) {
          setStatus("invalid");
        } else {
          setStatus("unavailable");
        }
      } catch {
        setStatus("unavailable");
      } finally {
        inFlight.current = false;
      }
    }

    function readLink() {
      const { hash, pathname } = window.location;
      if (!hash && started.current) return;
      started.current = true;

      const code = new URLSearchParams(hash.slice(1)).get("code");
      window.history.replaceState(window.history.state, "", pathname);
      if (inFlight.current) return;
      if (!code || !/^[a-zA-Z0-9_-]{43}$/.test(code)) {
        setStatus("invalid");
        return;
      }
      void redeem(code);
    }

    readLink();
    window.addEventListener("hashchange", readLink);
    return () => window.removeEventListener("hashchange", readLink);
  }, []);

  const message = messages[status];
  return (
    <AuthScreen
      title={message.title}
      subtitle={<span role="status">{message.detail}</span>}
    >
      <noscript className="text-center text-sm text-muted-foreground">
        Turn on JavaScript and reopen your support link.
      </noscript>
      {status !== "loading" && (
        <Button variant="outline" nativeButton={false} render={<Link href="/" />}>
          Go to Noom
        </Button>
      )}
    </AuthScreen>
  );
}
