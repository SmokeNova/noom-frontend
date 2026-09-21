import Link from "next/link";
import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
import { EmailVerificationForm } from "@/components/auth/email-verification-form";

export const metadata: Metadata = { title: "Verify your email" };

export default function VerifyEmailPage() {
  return (
    <AuthScreen
      title="Check your inbox"
      subtitle="Enter the six-digit code we sent to confirm your email and finish creating your account."
      footer={
        <Link href="/login" className="font-bold text-primary hover:underline">
          Back to sign in
        </Link>
      }
    >
      <EmailVerificationForm />
    </AuthScreen>
  );
}
