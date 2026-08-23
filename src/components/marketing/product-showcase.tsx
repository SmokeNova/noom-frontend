import { cn } from "@/lib/utils";

const PILLS = [
  { label: "Automatic transcripts", filled: true },
  { label: "Chapters", filled: false },
  { label: "Private or shared", filled: false },
];

export function ProductShowcase() {
  return (
    <div className="flex w-full max-w-[460px] flex-col gap-3.5">
      <div className="bg-scan flex aspect-[16/10] items-center justify-center rounded-[22px] border border-border bg-card">
        <span className="font-mono text-[10.5px] tracking-[0.18em] text-muted-foreground uppercase">
          Recording preview
        </span>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {PILLS.map((pill) => (
          <span
            key={pill.label}
            className={cn(
              "rounded-full px-4 py-2.5 text-[13px] font-bold",
              pill.filled
                ? "bg-primary-soft text-primary"
                : "border border-border bg-card"
            )}
          >
            {pill.label}
          </span>
        ))}
      </div>
    </div>
  );
}
