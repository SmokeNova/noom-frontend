import type { ApiComment } from "@/lib/api/client";

/**
 * The pure half of the comment thread: walking it, and predicting what a
 * reaction will look like before the server confirms it.
 *
 * Separated from `use-comments.ts` so it carries no React and no query client —
 * this is arithmetic over a tree, and it is the part worth testing directly.
 */

/** Flattens the tree for anything that needs every comment — scrubber markers. */
export function flattenComments(comments: ApiComment[]): ApiComment[] {
  return comments.flatMap((comment) => [comment, ...comment.replies]);
}

/**
 * Applies a reaction toggle optimistically, walking into replies.
 *
 * Two behaviours here are the reason this is worth pinning: a reaction whose
 * count reaches zero is **removed** rather than left as a pill showing `0`, and
 * a comment that is not the target is returned with its replies mapped rather
 * than untouched — the target is as likely to be a reply as a root, and an
 * implementation that only looked at the top level would silently do nothing
 * half the time.
 */
export function applyReaction(
  comment: ApiComment,
  commentId: string,
  emoji: string,
  on: boolean,
): ApiComment {
  if (comment.id !== commentId) {
    return {
      ...comment,
      replies: comment.replies.map((reply) => applyReaction(reply, commentId, emoji, on)),
    };
  }

  const existing = comment.reactions.find((r) => r.emoji === emoji);
  const reactions = existing
    ? comment.reactions
        .map((r) => (r.emoji === emoji ? { ...r, count: r.count + (on ? 1 : -1), mine: on } : r))
        .filter((r) => r.count > 0)
    : [...comment.reactions, { emoji, count: 1, mine: true }];

  return { ...comment, reactions };
}
