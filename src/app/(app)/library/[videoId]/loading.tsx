import { Skeleton } from "@/components/ui/skeleton";

/**
 * The owner's video page while its row is being read.
 *
 * The player's 16:9 box is the whole point of the skeleton: it reserves the
 * tallest element on the page, so the title, the tabs and the comment thread do
 * not jump down the screen the moment the video arrives.
 */
export default function VideoLoading() {
  return (
    <div
      className="flex flex-col gap-5 px-5 py-6 sm:px-7.5 sm:py-7"
      aria-busy="true"
      aria-label="Loading this recording"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Skeleton className="h-7 w-64 rounded-xl" />
        <div className="flex gap-2.5">
          <Skeleton className="h-10 w-28 rounded-full" />
          <Skeleton className="h-10 w-24 rounded-full" />
        </div>
      </div>

      <Skeleton className="aspect-video w-full rounded-3xl" />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-4 w-40 rounded-lg" />
          <Skeleton className="h-3 w-full rounded-lg" />
          <Skeleton className="h-3 w-11/12 rounded-lg" />
          <Skeleton className="h-3 w-2/3 rounded-lg" />
        </div>
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    </div>
  );
}
