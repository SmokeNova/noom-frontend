import { cn } from "@/lib/utils";

export function BrandMark({
  size = 30,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={cn(
        "shrink-0 text-primary",
        className,
      )}
    >
      <rect width="32" height="32" rx="10.24" fill="currentColor" />
      <circle cx="16" cy="16" r="5.76" fill="white" />
    </svg>
  );
}

export function BrandWordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "text-[19px] font-extrabold tracking-tight whitespace-nowrap",
        className,
      )}
    >
      Noom
    </span>
  );
}
