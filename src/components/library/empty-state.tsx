import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function EmptyState({
  title = "No videos here",
  description = "Nothing matches yet. Try a different search or filter.",
  ctaLabel,
  ctaHref,
}: {
  title?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Inbox className="size-5" strokeWidth={2} />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-[16px] font-bold">{title}</span>
        <span className="max-w-sm text-[13.5px] text-muted-foreground">{description}</span>
      </div>
      {ctaLabel && ctaHref && (
        <Button size="sm" className="mt-1" nativeButton={false} render={<Link href={ctaHref} />}>
          {ctaLabel}
        </Button>
      )}
    </div>
  );
}
