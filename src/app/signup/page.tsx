import Link from "next/link";
import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = { title: "Create your account" };

export default function SignUpPage() {
  return (
    <AuthScreen
      title={
        <>
          Record it once.
          <br />
          Send the link.
        </>
      }
      subtitle="Screen recordings with instant transcripts and chapters. No meeting required."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthScreen>
  );
}
