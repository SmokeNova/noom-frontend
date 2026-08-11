import { Suspense } from "react";
import { getMyFolders, getMyVideos } from "@/lib/api/videos";
import { flattenFolders } from "@/lib/api/videos";
import {
  FILTER_OPTIONS,
  isLibraryFilter,
  isLibrarySort,
  SORT_OPTIONS,
} from "@/lib/library-filters";
import { LibraryControls } from "./library-controls";
import { VideoCard } from "./video-card";
import { VideoListRow } from "./video-list-row";
import { EmptyState } from "./empty-state";
import { plural } from "@/lib/format";

/**
 * The library grid, for `/library` and for `/library/f/:folderId`.
 *
 * **Filtering, searching and sorting are the API's now.** They used to happen
 * here, over the whole library, which was defensible while the quota fit on one
 * page. `?q=` is what ended that: search reaches spoken words as well as titles
 * (§12.5), and a transcript is not something this process has — the database
 * answers it with the `tsvector` index built for exactly that query.
 */
export async function LibraryView({
  searchParams,
  folderId,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  /** Set by `/library/f/:folderId`; absent on `/library`. */
  folderId?: string;
}) {
  const params = await searchParams;
  const filterRaw = typeof params.filter === "string" ? params.filter : undefined;
  const filter = isLibraryFilter(filterRaw) ? filterRaw : "all";
  const sortRaw = typeof params.sort === "string" ? params.sort : undefined;
  const sort = isLibrarySort(sortRaw) ? sortRaw : "newest";
  const query = typeof params.q === "string" ? params.q : "";
  const view = params.view === "list" ? "list" : "grid";
  const hasTranscript = params.hasTranscript === "true" ? true : undefined;
  /**
   * `?folderId=root` is the "Unsorted" view, and it is a *query* rather than a
   * route because it names an absence rather than a place. The route parameter
   * wins when both are present — a URL cannot be inside a folder and outside
   * every folder at once.
   */
  const folderScope =
    folderId ?? (params.folderId === "root" ? "root" : undefined);

  const [videos, folderTree] = await Promise.all([
    getMyVideos({ filter, q: query || undefined, sort, folderId: folderScope, hasTranscript }),
    getMyFolders(),
  ]);

  const folder = folderId
    ? flattenFolders(folderTree.folders).find((f) => f.id === folderId)
    : undefined;

  const title = folder
    ? folder.name
    : folderScope === "root"
      ? "Unsorted"
      : filter === "all"
        ? "All videos"
        : (FILTER_OPTIONS.find((f) => f.id === filter)?.label ?? "All videos");

  // The filtered set, not the whole library — the prototype summed every video
  // regardless of the active filter, which reads as an oversight.
  const totalViews = videos.reduce((sum, v) => sum + v.views, 0);

  const isFiltered = filter !== "all" || query.length > 0 || hasTranscript === true;
  const sortLabel = SORT_OPTIONS.find((s) => s.id === sort)?.label ?? "";

  return (
    <div className="flex flex-col gap-5.5 px-5 py-6 sm:px-7.5 sm:py-7">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[30px] leading-tight font-extrabold tracking-tight sm:text-[34px]">
            {title}
          </h1>
          <span className="text-sm font-medium text-muted-foreground">
            {plural(videos.length, "video")} · {plural(totalViews, "total view")}
            {sort !== "newest" && ` · ${sortLabel.toLowerCase()}`}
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
            description={
              query
                ? "Nothing here matches that — titles and transcripts were both searched. Try a different term or clear the filters."
                : "Try a different filter, or clear them to see everything."
            }
          />
        ) : folder ? (
          <EmptyState
            title={`“${folder.name}” is empty`}
            description="Open a recording and use Move to file it in here."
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
