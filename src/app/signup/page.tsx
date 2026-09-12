import Link from "next/link";
import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { redirectAuthenticatedUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Create your account" };

export default async function SignUpPage() {
  await redirectAuthenticatedUser();

  return (
    <AuthScreen
      title="Create your Noom account"
      subtitle="Start recording and sharing in a few steps."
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
