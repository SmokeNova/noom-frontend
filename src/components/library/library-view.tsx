import { Suspense } from "react";
import { NewRecordingButton } from "@/components/app-shell/new-recording-button";
import { Spinner } from "@/components/ui/spinner";
import { getMyVideos } from "@/lib/api/videos";
import { isLibraryFilter, isLibrarySort, SORT_OPTIONS } from "@/lib/library-filters";
import { plural } from "@/lib/format";
import { LibraryControls } from "./library-controls";
import { VideoCard } from "./video-card";
import { EmptyState } from "./empty-state";

export async function LibraryView({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const filterRaw =
    typeof params.filter === "string" ? params.filter : undefined;
  const filter = isLibraryFilter(filterRaw) ? filterRaw : "all";
  const sortRaw = typeof params.sort === "string" ? params.sort : undefined;
  const sort = isLibrarySort(sortRaw) ? sortRaw : "newest";
  const query = typeof params.q === "string" ? params.q : "";

  const videos = await getMyVideos({ filter, q: query || undefined, sort });

  const totalViews = videos.reduce((sum, video) => sum + video.views, 0);
  const isFiltered = filter !== "all" || query.length > 0;
  const sortLabel =
    SORT_OPTIONS.find((option) => option.id === sort)?.label ?? "";

  return (
    <div className="mx-auto flex w-full max-w-[2400px] flex-col gap-6 px-5 py-6 sm:px-7 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[30px] leading-tight font-extrabold tracking-tight sm:text-[34px]">
            Library
          </h1>
          <span className="text-sm font-medium text-muted-foreground">
            {plural(videos.length, "recording")} · {plural(totalViews, "view")}
            {sort !== "newest" && ` · ${sortLabel.toLowerCase()}`}
          </span>
        </div>
        <NewRecordingButton size="lg" />
      </div>

      <Suspense
        fallback={
          <div className="flex min-h-10 items-center justify-center">
            <Spinner size="sm" label="Loading library controls" />
          </div>
        }
      >
        <LibraryControls />
      </Suspense>

      {videos.length === 0 ? (
        <EmptyState
          title={isFiltered ? "No matching recordings" : "Your library is empty"}
          description={
            isFiltered
              ? query
                ? "Nothing matches that title or transcript. Try another term or clear the filters."
                : "Try another filter, or clear it to see your whole library."
              : "Record your screen and your first recording will appear here when it is saved."
          }
          showRecordAction={!isFiltered}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 min-[2100px]:grid-cols-5">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
}
