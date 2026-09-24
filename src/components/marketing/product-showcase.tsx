import Image from "next/image";
import { LockKeyhole, Play, Search } from "lucide-react";

export function ProductShowcase() {
  return (
    <div className="relative mx-auto w-full max-w-[590px] lg:mr-0">
      <div className="overflow-hidden rounded-[20px] border border-border bg-card shadow-[0_24px_65px_-40px_rgba(20,20,26,0.4)] dark:shadow-[0_24px_65px_-40px_rgba(0,0,0,0.9)]">
        <div className="flex h-10 items-center justify-between border-b border-border bg-card px-4">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2 rounded-full bg-border" />
            <span className="size-2 rounded-full bg-border" />
            <span className="size-2 rounded-full bg-border" />
          </div>
          <span className="text-[11px] font-bold tracking-tight text-muted-foreground">Your library</span>
          <span className="w-[34px]" aria-hidden="true" />
        </div>
        <div className="relative aspect-[8/5] bg-card">
          <Image
            src="/product-library.png"
            alt="Noom library showing private and shared recordings"
            fill
            preload
            sizes="(min-width: 1024px) 590px, (min-width: 640px) 80vw, calc(100vw - 40px)"
            className="object-cover"
          />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[12px] font-semibold text-muted-foreground sm:justify-center">
        <span className="inline-flex items-center gap-1.5">
          <Play className="size-3.5 text-primary" aria-hidden="true" />
          Record
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Search className="size-3.5 text-primary" aria-hidden="true" />
          Find
        </span>
        <span className="inline-flex items-center gap-1.5">
          <LockKeyhole className="size-3.5 text-primary" aria-hidden="true" />
          Share when ready
        </span>
      </div>
    </div>
  );
}
