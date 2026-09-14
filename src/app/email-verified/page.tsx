import Link from "next/link";
import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Email verification" };

export default async function EmailVerifiedPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const failed = Boolean(error);
  return (
    <AuthScreen
      title={failed ? "Link expired" : "Email verified"}
      subtitle={failed ? "That verification link is invalid or has expired." : "Your address is confirmed. You can sign in to Noom."}
      footer={<Link href="/login" className="font-bold text-primary hover:underline">Back to sign in</Link>}
    >
      <Button render={<Link href={failed ? "/verify-email" : "/login"} />} size="xl">
        {failed ? "Request a new link" : "Sign in"}
      </Button>
    </AuthScreen>
  );
}
