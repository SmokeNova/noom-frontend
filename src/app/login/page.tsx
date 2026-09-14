import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
import { SignInForm } from "@/components/auth/sign-in-form";
import { redirectAuthenticatedUser } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Sign in" };

/**
 * `SignInForm` reads `?next=`, so its search-params hook needs Suspense.
 */
export default async function LoginPage() {
  await redirectAuthenticatedUser();

  return (
    <AuthScreen
      title="Sign in to Noom"
      subtitle="Access your recordings and settings."
      footer={
        <>
          New here?{" "}
          <Link href="/signup" className="font-bold text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <Suspense fallback={null}>
        <SignInForm />
      </Suspense>
    </AuthScreen>
  );
}
