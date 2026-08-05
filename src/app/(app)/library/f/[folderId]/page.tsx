import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LibraryView } from "@/components/library/library-view";
import { flattenFolders, getMyFolders } from "@/lib/api/videos";

/**
 * §17's `/library/f/:folderId`.
 *
 * A route rather than a query parameter, because a folder is a *place*: the URL
 * is bookmarkable, survives a refresh, and the back button walks out of it. The
 * search, sort and view controls keep working here because they stay in the
 * query string, which is exactly the division a route-plus-query gives you.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ folderId: string }>;
}): Promise<Metadata> {
  const { folderId } = await params;
  const folder = flattenFolders((await getMyFolders()).folders).find((f) => f.id === folderId);
  return { title: folder ? folder.name : "Library" };
}

export default async function FolderPage({
  params,
  searchParams,
}: {
  params: Promise<{ folderId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { folderId } = await params;

  /**
   * 404 for a folder that is not the caller's as well as for one that never
   * existed — `getMyFolders` only ever returns this user's tree, so "not in it"
   * is the whole check, and it answers both cases identically for the same
   * reason the API does (§15.1).
   */
  const folder = flattenFolders((await getMyFolders()).folders).find((f) => f.id === folderId);
  if (!folder) notFound();

  return <LibraryView searchParams={searchParams} folderId={folderId} />;
}
