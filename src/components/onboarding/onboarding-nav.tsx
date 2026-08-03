import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * The footer row of an onboarding step: something on the left, the way forward
 * on the right.
 *
 * `back` is a node rather than an href because step one has nowhere to go back
 * *to* — the flow is required, so a link out of it would be redirected straight
 * back in. It gets a sign-out button instead, which is the honest version of
 * "I don't want to be here".
 */
export function OnboardingNav({
  back,
  nextHref,
  nextLabel,
  skipHref,
}: {
  back?: React.ReactNode;
  nextHref: string;
  nextLabel: string;
  skipHref?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
      {back}
      <div className="flex-1" />
      {skipHref && (
        <Button variant="ghost" size="lg" nativeButton={false} render={<Link href={skipHref} />}>
          Skip for now
        </Button>
      )}
      <Button size="lg" nativeButton={false} render={<Link href={nextHref} />}>
        {nextLabel}
      </Button>
    </div>
  );
}

export function OnboardingBackLink({ href, label = "Back" }: { href: string; label?: string }) {
  return (
    <Button variant="outline" size="lg" nativeButton={false} render={<Link href={href} />}>
      {label}
    </Button>
  );
}
