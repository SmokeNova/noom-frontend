import { Skeleton } from "@/components/ui/skeleton";

/**
 * What `/library` looks like while the API is answering.
 *
 * It mirrors the real grid's geometry — same paddings, same heading block, same
 * 16:9 tiles at the same breakpoints — because the point of a skeleton is that
 * nothing moves when the content lands. A generic spinner would reflow the whole
 * page on arrival, which reads as slower than the wait it replaced.
 *
 * Six tiles, not ten: the fold is what matters and a screen of grey rectangles
 * scrolling past the viewport is noise.
 */
export function LibrarySkeleton() {
  return (
    <div
      className="flex flex-col gap-5.5 px-5 py-6 sm:px-7.5 sm:py-7"
      aria-busy="true"
      aria-label="Loading your library"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8.5 w-52 rounded-xl" />
        <Skeleton className="h-4 w-36 rounded-lg" />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Skeleton className="h-10 w-64 rounded-full" />
        <Skeleton className="h-10 w-32 rounded-full" />
        <Skeleton className="h-10 w-28 rounded-full" />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <Skeleton className="aspect-video w-full rounded-2xl" />
            <Skeleton className="h-4 w-4/5 rounded-lg" />
            <Skeleton className="h-3 w-1/2 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
