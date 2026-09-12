import Image from "next/image";

import { cn } from "@/lib/utils";

const PILLS = [
  { label: "Automatic transcripts", filled: true },
  { label: "Chapters", filled: false },
  { label: "Private or shared", filled: false },
];

export function ProductShowcase() {
  return (
    <div className="flex w-full max-w-[460px] flex-col gap-3.5">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] border border-border bg-card">
        <Image
          src="/product-library.png"
          alt="Noom library showing private and shared recordings"
          fill
          preload
          sizes="(min-width: 1024px) 460px, calc(100vw - 48px)"
          className="object-cover"
        />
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
