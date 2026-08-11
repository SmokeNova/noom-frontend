import { Skeleton } from "@/components/ui/skeleton";

/**
 * `/library/loading.tsx` would otherwise cover this route — a `loading.tsx`
 * applies to its whole subtree — and it draws a grid of 16:9 video tiles, which
 * is the wrong shape here by a long way. This one mirrors the folder cards, for
 * the same reason the library's mirrors the video ones: nothing should move when
 * the content lands.
 */
export default function FoldersLoading() {
  return (
    <div
      className="flex flex-col gap-5.5 px-5 py-6 sm:px-7.5 sm:py-7"
      aria-busy="true"
      aria-label="Loading your folders"
    >
      <Skeleton className="h-8 w-24 rounded-full" />

      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8.5 w-40 rounded-xl" />
          <Skeleton className="h-4 w-52 rounded-lg" />
        </div>
        <Skeleton className="h-10 w-36 rounded-full" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-[136px] w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
