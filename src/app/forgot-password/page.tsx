import Link from "next/link";
import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
import { PasswordResetRequestForm } from "@/components/auth/password-reset-request-form";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <AuthScreen
      title="Forgot your password?"
      subtitle="Enter your account email and we’ll send a reset link."
      footer={
        <Link href="/login" className="font-bold text-primary hover:underline">
          Back to sign in
        </Link>
      }
    >
      <PasswordResetRequestForm />
    </AuthScreen>
  );
}
