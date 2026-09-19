import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Set a new password",
  referrer: "no-referrer",
};

export default function ResetPasswordPage() {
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
      <Suspense fallback={null}>
        <ResetPasswordForm />
      </Suspense>
    </AuthScreen>
  );
}
