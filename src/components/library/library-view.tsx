import { Suspense } from "react";
import { getMyVideos } from "@/lib/api/videos";
import { filterVideos, isLibraryFilter, FILTER_OPTIONS } from "@/lib/library-filters";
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
  const query = typeof params.q === "string" ? params.q : "";
  const view = params.view === "list" ? "list" : "grid";

  /**
   * Memoized per render, and the same call the layout makes for the sidebar's
   * counts — so a navigation inside the app group costs one request, not two.
   * Filtering happens here rather than in the query string because a whole
   * library fits in one page at the current quota; see `lib/api/videos.ts`.
   */
  const allVideos = await getMyVideos();
  const videos = filterVideos(allVideos, { filter, query });

  const title =
    filter === "all"
      ? "All videos"
      : (FILTER_OPTIONS.find((f) => f.id === filter)?.label ?? "All videos");

  // The filtered set, not the whole library — the prototype summed every video
  // regardless of the active filter, which reads as an oversight.
  const totalViews = videos.reduce((sum, v) => sum + v.views, 0);

  const isFiltered = filter !== "all" || query.length > 0;

  return (
    <div className="flex flex-col gap-5.5 px-5 py-6 sm:px-7.5 sm:py-7">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[30px] leading-tight font-extrabold tracking-tight sm:text-[34px]">
            {title}
          </h1>
          <span className="text-sm font-medium text-muted-foreground">
            {videos.length} {videos.length === 1 ? "video" : "videos"} · {totalViews} total views
          </span>
        </div>
      </div>

      <Suspense fallback={null}>
        <LibraryControls />
      </Suspense>

      {videos.length === 0 ? (
        isFiltered ? (
          <EmptyState
            title="No videos match"
            description="Try a different search term or clear the filters."
          />
        ) : (
          <EmptyState
            title="No recordings yet"
            description="Hit New recording in the sidebar to capture your screen. It'll appear here the moment it finishes uploading."
          />
        )
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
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
            {videos.map((video) => (
              <VideoListRow key={video.id} video={video} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
