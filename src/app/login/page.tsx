import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

/**
 * Sign-in. There is no "forgot password?" link, deliberately: with no domain
 * there is no transactional email, so a reset token could not be delivered and
 * the link would dead-end (§7.2.1). It arrives the day a mail provider does.
 *
 * `SignInForm` reads `?next=` — the path the proxy bounced this visitor from —
 * so `useSearchParams` inside it needs a Suspense boundary.
 */
export default function LoginPage() {
  return (
    <AuthScreen
      title="Welcome back."
      subtitle="Sign in to your library, your links and everything you've recorded."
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
