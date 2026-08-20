import { Suspense } from "react";
import { NewRecordingButton } from "@/components/app-shell/new-recording-button";
import { getMyVideos } from "@/lib/api/videos";
import { countByPrivacy, isLibraryFilter, isLibrarySort, SORT_OPTIONS } from "@/lib/library-filters";
import { plural } from "@/lib/format";
import { LibraryControls } from "./library-controls";
import { VideoCard } from "./video-card";
import { VideoListRow } from "./video-list-row";
import { EmptyState } from "./empty-state";

export async function LibraryView({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const filterRaw = typeof params.filter === "string" ? params.filter : undefined;
  const filter = isLibraryFilter(filterRaw) ? filterRaw : "all";
  const sortRaw = typeof params.sort === "string" ? params.sort : undefined;
  const sort = isLibrarySort(sortRaw) ? sortRaw : "newest";
  const query = typeof params.q === "string" ? params.q : "";
  const view = params.view === "list" ? "list" : "grid";
  const hasTranscript = params.hasTranscript === "true" ? true : undefined;

  const allVideosPromise = getMyVideos();
  const isDefaultQuery = filter === "all" && !query && sort === "newest" && !hasTranscript;
  const videosPromise = isDefaultQuery
    ? allVideosPromise
    : getMyVideos({ filter, q: query || undefined, sort, hasTranscript });
  const [videos, allVideos] = await Promise.all([videosPromise, allVideosPromise]);

  const totalViews = videos.reduce((sum, video) => sum + video.views, 0);
  const isFiltered = filter !== "all" || query.length > 0 || hasTranscript === true;
  const sortLabel = SORT_OPTIONS.find((option) => option.id === sort)?.label ?? "";

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-6 px-5 py-7 sm:px-8 sm:py-9">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[30px] leading-tight font-extrabold tracking-tight sm:text-[34px]">
            Library
          </h1>
          <span className="text-sm font-medium text-muted-foreground">
            {plural(videos.length, "video")} · {plural(totalViews, "total view")}
            {sort !== "newest" && ` · ${sortLabel.toLowerCase()}`}
          </span>
        </div>
        <NewRecordingButton size="lg" />
      </div>

      <Suspense fallback={null}>
        <LibraryControls counts={countByPrivacy(allVideos)} />
      </Suspense>

      {videos.length === 0 ? (
        <EmptyState
          title={isFiltered ? "No videos match" : "No recordings yet"}
          description={
            isFiltered
              ? query
                ? "Nothing matches that title or transcript. Try another term or clear the filters."
                : "Try another filter, or clear it to see your whole library."
              : "Record your screen and your first video will appear here as soon as it finishes uploading."
          }
          showRecordAction={!isFiltered}
        />
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {videos.map((video) => <VideoCard key={video.id} video={video} />)}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border">
          <div className="hidden grid-cols-[88px_1fr_130px_110px_110px] gap-4 border-b border-border bg-background px-5 py-3 font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase sm:grid">
            <span />
            <span>Title</span>
            <span>Access</span>
            <span>Views</span>
            <span>Created</span>
          </div>
          <div className="flex flex-col bg-card">
            {videos.map((video) => <VideoListRow key={video.id} video={video} />)}
          </div>
        </div>
      )}
    </div>
  );
}
