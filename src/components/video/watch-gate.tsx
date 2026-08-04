"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Lock, TimerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { ApiError, watchApi } from "@/lib/api/client";

/**
 * The three ways a watch page ends in something other than a video (§9.4).
 *
 * Each is a designed screen rather than an error, and the distinction matters to
 * the person reading it: "sign in with the account this was shared with" is
 * actionable, "type the password" is actionable, "this link expired" is not, and
 * a generic failure page would flatten all three into a shrug.
 *
 * A missing video is deliberately **not** here — it is `notFound()`, because a
 * private video and a slug that never existed have to be indistinguishable.
 */
function GateShell({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-muted/40 px-5 py-10">
      <Link href="/" className="flex items-center gap-2.5">
        <BrandMark size={28} />
        <BrandWordmark className="text-[17px]" />
      </Link>

      <div className="flex w-full max-w-[420px] flex-col items-center gap-4 rounded-[26px] border border-border bg-card p-7 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          {icon}
        </div>
        <h1 className="text-[21px] font-extrabold tracking-tight text-wrap-pretty">{title}</h1>
        {children}
      </div>
    </div>
  );
}

export function PasswordGate({ slug }: { slug: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!password || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      await watchApi.submitPassword(slug, password);
      /**
       * The cookie the API just set is httpOnly, so the *server* has to be the
       * one to notice it. `router.refresh()` re-runs the page's server render
       * with the new cookie attached — nothing on this side can read it, and
       * nothing needs to.
       */
      router.refresh();
    } catch (e) {
      // 429 is a real outcome here: five attempts per fifteen minutes, per IP
      // and video, and saying "wrong password" to a rate-limited caller would
      // send them straight back into the wall.
      const message =
        e instanceof ApiError && e.status === 429
          ? "Too many attempts. Try again in a few minutes."
          : "That password doesn't match.";
      setError(message);
      setSubmitting(false);
    }
  }

  return (
    <GateShell icon={<Lock className="size-5" strokeWidth={2.25} />} title="This video is password protected">
      <p className="text-[13.5px] text-muted-foreground text-wrap-pretty">
        Ask whoever shared it for the password.
      </p>
      <form onSubmit={submit} className="flex w-full flex-col gap-2.5">
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          autoFocus
          aria-label="Video password"
        />
        {error && <span className="text-[12.5px] font-semibold text-destructive">{error}</span>}
        <Button type="submit" size="lg" disabled={!password || submitting}>
          {submitting ? "Checking…" : "Watch video"}
        </Button>
      </form>
    </GateShell>
  );
}

export function SignInGate({ slug, inviteToken }: { slug: string; inviteToken: string | null }) {
  /**
   * The invite token has to survive the round trip through sign-in. Dropping it
   * would send someone who followed an invite link to a page telling them to
   * sign in, and then — having signed in — to the same page again, because the
   * one thing that would have granted them access was thrown away on the way.
   */
  const next = inviteToken
    ? `/v/${slug}?invite=${encodeURIComponent(inviteToken)}`
    : `/v/${slug}`;

  return (
    <GateShell
      icon={<KeyRound className="size-5" strokeWidth={2.25} />}
      title="This video was shared with specific people"
    >
      <p className="text-[13.5px] text-muted-foreground text-wrap-pretty">
        Sign in with the account you opened the invite link on. If you have not opened it yet, go
        back to the link you were sent — that is what grants access, not your email address.
      </p>
      <Button
        size="lg"
        className="w-full"
        nativeButton={false}
        render={<Link href={`/login?next=${encodeURIComponent(next)}`} />}
      >
        Sign in
      </Button>
    </GateShell>
  );
}

export function ExpiredGate() {
  return (
    <GateShell icon={<TimerOff className="size-5" strokeWidth={2.25} />} title="This link has expired">
      <p className="text-[13.5px] text-muted-foreground text-wrap-pretty">
        The owner set an expiry date and it has passed. Ask them for a fresh link.
      </p>
      <Button size="lg" variant="outline" className="w-full" nativeButton={false} render={<Link href="/" />}>
        Go to Noom
      </Button>
    </GateShell>
  );
}
