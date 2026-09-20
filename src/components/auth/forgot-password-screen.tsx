"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthScreen } from "@/components/auth/auth-screen";
import { PasswordResetRequestForm } from "@/components/auth/password-reset-request-form";

export function ForgotPasswordScreen() {
  const [sent, setSent] = useState(false);

  return (
    <AuthScreen
      title={sent ? "Check your inbox" : "Forgot your password?"}
      subtitle={
        sent
          ? undefined
          : "Enter your account email and we’ll send a reset link."
      }
      titleClassName={
        sent
          ? undefined
          : "text-[clamp(1.65rem,8vw,2.25rem)] whitespace-nowrap"
      }
      footer={
        <Link href="/login" className="font-bold text-primary hover:underline">
          Back to sign in
        </Link>
      }
    >
      {sent ? (
        <div
          role="status"
          className="rounded-2xl border border-primary/25 bg-primary-soft px-5 py-5 text-center"
        >
          <p className="text-base font-bold text-foreground">
            A secure reset link is on its way.
          </p>
          <p className="mt-2 text-[13.5px] leading-6 text-muted-foreground">
            Open it to choose a new password. Check your spam folder if it
            doesn’t arrive shortly.
          </p>
        </div>
      ) : (
        <PasswordResetRequestForm onSent={() => setSent(true)} />
      )}
    </AuthScreen>
  );
}
