import { cn } from "@/lib/utils";
import { PRIVACY_LABEL } from "@/lib/library-filters";
import type { VideoPrivacy } from "@/lib/types";

const STYLES: Record<VideoPrivacy, string> = {
  link: "bg-primary-soft text-primary",
  emails: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-400",
  private: "bg-muted text-muted-foreground",
};

export function PrivacyBadge({
  privacy,
  className,
}: {
  privacy: VideoPrivacy;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap",
        STYLES[privacy],
        className
      )}
    >
      {PRIVACY_LABEL[privacy]}
    </span>
  );
}
