import type { Folder } from "@/lib/types";

/**
 * Pure folder-tree helpers, in a module with no `server-only` import.
 *
 * `flattenFolders` used to live in `lib/api/videos.ts`, which is `server-only`
 * — fine while its only callers were server components, and a wall the moment
 * a Client Component needed it too (the folders page, and the destination
 * picker on the save screen). The function itself never touched the network;
 * it was sharing a file with things that do. `lib/api/videos.ts` re-exports it,
 * so the server-side call sites are unchanged.
 */

/** Depth-first, so a list of destinations reads in tree order. */
export function flattenFolders(folders: Folder[]): Folder[] {
  return folders.flatMap((folder) => [folder, ...flattenFolders(folder.children)]);
}

/** Every folder in the tree, so a count can be compared against the quota. */
export function countFolders(folders: Folder[]): number {
  return folders.reduce((total, folder) => total + 1 + countFolders(folder.children), 0);
}
