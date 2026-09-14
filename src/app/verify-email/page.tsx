import Link from "next/link";
import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
import { EmailRequestForm } from "@/components/auth/email-request-form";

export const metadata: Metadata = { title: "Verify your email" };

export default function VerifyEmailPage() {
  return (
    <AuthScreen
      title="Verify your email"
      subtitle="Enter your address and we’ll send a fresh verification link if it still needs one."
      footer={<Link href="/login" className="font-bold text-primary hover:underline">Back to sign in</Link>}
    >
      <EmailRequestForm kind="verification" />
    </AuthScreen>
  );
}
