import { LibrarySkeleton } from "@/components/library/library-skeleton";

/**
 * `/library` is server-rendered against an API on a free instance that sleeps,
 * so the first navigation after a quiet spell genuinely waits. Without this file
 * that wait is a frozen previous page and no signal that anything is happening;
 * with it, Next streams the shell immediately and fills the grid in.
 *
 * The stable shell and this skeleton paint while the server reads the library.
 */
export default function LibraryLoading() {
  return <LibrarySkeleton />;
}
