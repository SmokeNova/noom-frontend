import { LibrarySkeleton } from "@/components/library/library-skeleton";

/**
 * `/library` is server-rendered against an API on a free instance that sleeps,
 * so the first navigation after a quiet spell genuinely waits. Without this file
 * that wait is a frozen previous page and no signal that anything is happening;
 * with it, Next streams the shell immediately and fills the grid in.
 *
 * It covers `/library/f/:folderId` too — a `loading.tsx` applies to the segment
 * and everything under it.
 */
export default function LibraryLoading() {
  return <LibrarySkeleton />;
}
