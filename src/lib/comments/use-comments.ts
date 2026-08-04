"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { commentsApi, type ApiComment } from "@/lib/api/client";
import { applyReaction } from "@/lib/comments/comment-tree";

export { flattenComments } from "@/lib/comments/comment-tree";

/**
 * The comment thread, polled rather than pushed (§10.4).
 *
 * Fifteen seconds, and only while the tab is visible. The plan's original reason
 * for not using websockets ("serverless functions can't hold connections") no
 * longer applies — the API is a long-lived process now — so this is a choice:
 * polling needs no connection state, no reconnect logic and no fan-out story,
 * and a fifteen-second delay on a comment thread is not a product problem. A
 * persistent connection per viewer is also a poor fit for 512 MB / 0.1 CPU.
 */
const POLL_INTERVAL_MS = 15_000;

export const commentsKey = (slug: string) => ["comments", slug] as const;

export function useComments(slug: string, enabled = true) {
  return useQuery({
    queryKey: commentsKey(slug),
    queryFn: () => commentsApi.list(slug),
    enabled,
    /**
     * `refetchIntervalInBackground` is left at its default `false`, which is the
     * "while the tab is focused" half of §10.4. A background tab polling every
     * fifteen seconds forever is exactly the fixed short interval that drains
     * Neon's compute budget (§2.3), and nobody is reading it.
     */
    refetchInterval: POLL_INTERVAL_MS,
  });
}

export function usePostComment(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { body: string; timestampMs?: number | null; parentId?: string }) =>
      commentsApi.create(slug, input),
    /**
     * Refetch rather than splice the response into the cache. The server decides
     * where a reply nests and what `canEdit` is worth, and a client that guessed
     * would be right until the moment it was not — the mutation returns the
     * comment, but not the rest of the thread that may have moved under it.
     */
    onSuccess: () => queryClient.invalidateQueries({ queryKey: commentsKey(slug) }),
  });
}

export function useEditComment(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, body }: { commentId: string; body: string }) =>
      commentsApi.update(slug, commentId, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: commentsKey(slug) }),
  });
}

export function useDeleteComment(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => commentsApi.remove(slug, commentId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: commentsKey(slug) }),
  });
}

/**
 * Reactions, optimistically. This is the one mutation worth the extra code: a
 * reaction is a single tap whose entire purpose is to feel instant, and a
 * round trip before the count moves reads as a broken button.
 *
 * The rollback is not decoration — the server refuses a reaction on a video
 * whose comments have been turned off, which is a state the page may not have
 * learned about yet.
 */
export function useToggleReaction(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, emoji, on }: { commentId: string; emoji: string; on: boolean }) =>
      commentsApi.react(slug, commentId, emoji, on),

    onMutate: async ({ commentId, emoji, on }) => {
      await queryClient.cancelQueries({ queryKey: commentsKey(slug) });
      const previous = queryClient.getQueryData<ApiComment[]>(commentsKey(slug));

      queryClient.setQueryData<ApiComment[]>(commentsKey(slug), (old) =>
        old?.map((comment) => applyReaction(comment, commentId, emoji, on)),
      );

      return { previous };
    },

    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(commentsKey(slug), context.previous);
    },

    onSettled: () => queryClient.invalidateQueries({ queryKey: commentsKey(slug) }),
  });
}
