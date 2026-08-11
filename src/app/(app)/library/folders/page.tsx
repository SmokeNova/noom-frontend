import type { Metadata } from "next";
import { FoldersView } from "@/components/library/folders-view";
import { getMyFolders, getMyVideos } from "@/lib/api/videos";

export const metadata: Metadata = { title: "Folders" };

/**
 * `/library/folders` — the management view for the sidebar's tree.
 *
 * A static segment under `/library`, which Next matches ahead of the sibling
 * `[videoId]`, and there is no ambiguity to worry about besides: a video id is
 * a uuid.
 *
 * Both reads are already made by `(app)/layout.tsx` for the sidebar, and
 * `getMyVideos`/`getMyFolders` are `cache()`d on their arguments — so this page
 * costs nothing beyond what rendering the shell around it costs anyway. The
 * unsorted count is derived here rather than plumbed through the shell's
 * summary so this page owns its own numbers.
 */
export default async function FoldersPage() {
  const [tree, videos] = await Promise.all([getMyFolders(), getMyVideos().catch(() => [])]);

  return (
    <FoldersView
      folders={tree.folders}
      maxFolders={tree.maxFolders}
      unsortedCount={videos.filter((video) => !video.folderId).length}
    />
  );
}
