import { Skeleton } from "@/components/ui/skeleton";

/**
 * The owner's video page while its row is being read.
 *
 * The player's 16:9 box is the whole point of the skeleton: it reserves the
 * tallest element on the page, so the title and tabs do
 * not jump down the screen the moment the video arrives.
 */
export default function VideoLoading() {
  return (
    <div
      className="mx-auto flex w-full max-w-[2400px] flex-col gap-5 px-5 py-6 sm:px-7 sm:py-8"
      aria-busy="true"
      aria-label="Loading this recording"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-10 w-36 rounded-full" />
        <div className="ml-auto flex flex-wrap justify-end gap-2.5">
          <Skeleton className="h-10 w-24 rounded-full" />
          <Skeleton className="h-10 w-24 rounded-full" />
          <Skeleton className="h-10 w-24 rounded-full" />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5.5 lg:grid-cols-[minmax(0,1fr)_minmax(340px,520px)]">
        <div className="flex min-w-0 flex-col gap-4">
          <Skeleton className="aspect-video w-full rounded-3xl" />
          <Skeleton className="h-7 w-64 rounded-xl" />
          <Skeleton className="h-3 w-full rounded-lg" />
          <Skeleton className="h-3 w-11/12 rounded-lg" />
          <Skeleton className="h-3 w-2/3 rounded-lg" />
        </div>
        <Skeleton className="h-[560px] w-full rounded-3xl" />
      </div>
    </div>
  );
}
