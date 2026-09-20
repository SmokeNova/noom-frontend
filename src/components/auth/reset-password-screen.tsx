"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AuthScreen } from "@/components/auth/auth-screen";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { Button } from "@/components/ui/button";

export function ResetPasswordScreen({
  token,
  hasLinkError,
}: {
  token?: string;
  hasLinkError: boolean;
}) {
  const invalid = !token || hasLinkError;
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (token || hasLinkError) {
      // The token is single-use; keep it out of subsequent navigations and logs.
      window.history.replaceState(window.history.state, "", "/reset-password");
    }
  }, [token, hasLinkError]);

  if (done) {
    return (
      <AuthScreen title="Password updated">
        <div
          role="status"
          className="rounded-2xl border border-primary/25 bg-primary-soft px-5 py-5 text-center"
        >
          <p className="text-base font-bold text-foreground">
            Your password has been changed.
          </p>
          <p className="mt-2 text-[13.5px] leading-6 text-muted-foreground">
            Sign in with your new password to continue.
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/login" />}
          size="xl"
        >
          Sign in
        </Button>
      </AuthScreen>
    );
  }

  if (invalid) {
    return (
      <AuthScreen
        title="Reset link unavailable"
        footer={
          <Link href="/login" className="font-bold text-primary hover:underline">
            Back to sign in
          </Link>
        }
      >
        <div
          role="alert"
          className="rounded-2xl border border-border bg-card px-5 py-5 text-center"
        >
          <p className="text-base font-bold text-foreground">
            This reset link is invalid or has expired.
          </p>
          <p className="mt-2 text-[13.5px] leading-6 text-muted-foreground">
            Request a fresh link to continue securely.
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/forgot-password" />}
          size="xl"
        >
          Request a new link
        </Button>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Set a new password"
      subtitle="Choose a password for your Noom account."
      footer={
        <Link href="/login" className="font-bold text-primary hover:underline">
          Back to sign in
        </Link>
      }
    >
      <ResetPasswordForm token={token} onDone={() => setDone(true)} />
    </AuthScreen>
  );
}
