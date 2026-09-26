import Image from "next/image";
import { Library, LockKeyhole } from "lucide-react";

export function ProductShowcase() {
  return (
    <figure className="w-full min-w-0 overflow-hidden rounded-[4px] border border-foreground/15 bg-card">
      <div className="relative aspect-[1919/960] w-full overflow-hidden bg-card">
        <Image
          src="/noom-hero.png"
          alt="Noom library showing a searchable shared recording"
          fill
          preload
          sizes="(min-width: 1024px) 55vw, (min-width: 640px) calc(100vw - 40px), calc(100vw - 24px)"
          className="object-cover"
        />
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border px-4 py-3.5 text-[12px] sm:px-5">
        <span className="inline-flex items-center gap-2 font-bold text-foreground">
          <Library className="size-4 text-primary" aria-hidden="true" />
          One home for every recording
        </span>
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <LockKeyhole className="size-3.5" aria-hidden="true" />
          Private or shared by link
        </span>
      </figcaption>
    </figure>
  );
}
