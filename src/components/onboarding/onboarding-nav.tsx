import Link from "next/link";
import { Button } from "@/components/ui/button";

export function OnboardingNav({
  backHref,
  backLabel,
  nextHref,
  nextLabel,
  skipHref,
}: {
  backHref: string;
  backLabel: string;
  nextHref: string;
  nextLabel: string;
  skipHref?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
      <Button variant="outline" size="lg" nativeButton={false} render={<Link href={backHref} />}>
        {backLabel}
      </Button>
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
