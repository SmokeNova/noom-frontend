import { Skeleton } from "@/components/ui/skeleton";

/**
 * Settings became a server render when the transcript preference moved onto the
 * profile row, and it grew a second server-owned card with the account name and
 * picture — so it now waits on `/me` like every other protected page and needs
 * the same courtesy while it does.
 */
export default function SettingsLoading() {
  return (
    <div
      className="mx-auto flex w-full max-w-[840px] flex-col gap-6 px-5 py-7 sm:px-8 sm:py-9"
      aria-busy="true"
      aria-label="Loading settings"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8.5 w-40 rounded-xl" />
        <Skeleton className="h-4 w-64 rounded-lg" />
      </div>

      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-44 w-full rounded-3xl" />
      ))}
    </div>
  );
}
