import { cn } from "@/lib/utils";

export function BrandMark({
  size = 30,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[32%] bg-primary",
        className
      )}
      style={{ width: size, height: size }}
    >
      <div
        className="rounded-full bg-white"
        style={{ width: size * 0.36, height: size * 0.36 }}
      />
    </div>
  );
}

export function BrandWordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "text-[19px] font-extrabold tracking-tight whitespace-nowrap",
        className
      )}
    >
      Noom
    </span>
  );
}
