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
      className="mx-auto flex w-full max-w-[2400px] flex-col gap-6 px-5 py-6 sm:px-7 sm:py-8"
      aria-busy="true"
      aria-label="Loading your library"
    >
      <div className="flex items-center justify-between gap-5">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8.5 w-44 rounded-xl" />
          <Skeleton className="h-4 w-36 rounded-lg" />
        </div>
        <Skeleton className="h-11 w-40 rounded-full" />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Skeleton className="h-11 w-full rounded-full lg:max-w-[540px]" />
        <div className="grid grid-cols-2 gap-2.5 sm:flex">
          <Skeleton className="h-11 w-full rounded-full sm:w-[180px]" />
          <Skeleton className="h-11 w-full rounded-full sm:w-[165px]" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 min-[2100px]:grid-cols-5">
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
