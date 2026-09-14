import Link from "next/link";
import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
import { EmailRequestForm } from "@/components/auth/email-request-form";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <AuthScreen
      title="Forgot your password?"
      subtitle="Enter your account email and we’ll send a reset link."
      footer={<Link href="/login" className="font-bold text-primary hover:underline">Back to sign in</Link>}
    >
      <EmailRequestForm kind="password_reset" />
    </AuthScreen>
  );
}
