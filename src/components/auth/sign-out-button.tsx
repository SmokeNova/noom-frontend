"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { endSession } from "@/lib/auth/end-session";
import { SIGN_IN_PATH } from "@/lib/auth/routes";
import { useAppDataInvalidation } from "@/lib/queries/use-app-data-invalidation";

/**
 * Signing out is a request, not a link: the API has to be told to revoke the
 * session row and clear the cookie. A `<Link href="/login">` — which is what
 * this replaced — left the session alive and the user signed in on their next
 * visit.
 *
 * Clearing React Query and refreshing the route removes both client and RSC
 * data from the previous session. The refresh goes before navigation: called
 * after, it starts a competing navigation for the route being left.
 */
export function SignOutButton({
  children = "Sign out",
  ...props
}: React.ComponentProps<typeof Button>) {
  const router = useRouter();
  const { clearAll } = useAppDataInvalidation();
  const [signingOut, setSigningOut] = useState(false);

  async function onSignOut() {
    setSigningOut(true);
    if (!(await endSession())) {
      setSigningOut(false);
      return;
    }
    clearAll();
    router.refresh();
    router.replace(SIGN_IN_PATH);
  }

  return (
    <Button
      {...props}
      onClick={onSignOut}
      disabled={signingOut || props.disabled}
    >
      {signingOut ? "Signing out…" : children}
    </Button>
  );
}
