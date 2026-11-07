import type { Metadata } from "next";
import { SupportSignInScreen } from "@/components/auth/support-sign-in-screen";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Support sign-in",
  robots: { index: false, follow: false },
};

export default function SupportSignInPage() {
  return <SupportSignInScreen />;
}
