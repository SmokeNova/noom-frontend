"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { endSession } from "@/lib/auth/end-session";
import { SIGN_IN_PATH } from "@/lib/auth/routes";

/**
 * Signing out is a request, not a link: the API has to be told to revoke the
 * session row and clear the cookie. A `<Link href="/login">` — which is what
 * this replaced — left the session alive and the user signed in on their next
 * visit.
 *
 * `refresh()` drops every RSC payload the router cached while signed in, so
 * nothing from the previous session survives in the client cache for the next
 * person at this browser. It goes before the navigation: called after, it
 * starts a competing navigation for the route being left.
 */
export function SignOutButton({
  children = "Sign out",
  ...props
}: React.ComponentProps<typeof Button>) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function onSignOut() {
    setSigningOut(true);
    if (!(await endSession())) {
      setSigningOut(false);
      return;
    }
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
