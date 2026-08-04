"use client";

import { useState } from "react";
import Link from "next/link";
import { Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useComments,
  useDeleteComment,
  useEditComment,
  usePostComment,
  useToggleReaction,
} from "@/lib/comments/use-comments";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ApiComment } from "@/lib/api/client";
import { CommentItem } from "./comment-item";

const MAX_LENGTH = 2000;

/**
 * The comment thread, shared by the owner page and the public watch page.
 *
 * One component for both because they are the same feature seen by people with
 * different permissions, and the API already answers that question: `canComment`
 * arrives from `GET /watch/:slug`, computed from the owner's `allowComments` and
 * the caller's role. Nothing here re-derives it, and the server refuses the post
 * regardless — this only decides whether a composer is drawn.
 */
export function CommentsPanel({
  slug,
  canComment,
  allowComments,
  signedIn,
  currentT,
  onSeek,
}: {
  slug: string;
  canComment: boolean;
  allowComments: boolean;
  signedIn: boolean;
  /** The player's position, so a new comment can be pinned to it. */
  currentT: number;
  onSeek: (seconds: number) => void;
}) {
  const { data: comments, isPending, isError } = useComments(slug);
  const post = usePostComment(slug);
  const edit = useEditComment(slug);
  const remove = useDeleteComment(slug);
  const react = useToggleReaction(slug);

  const [draft, setDraft] = useState("");
  const [pinToTime, setPinToTime] = useState(true);
  const [replyTo, setReplyTo] = useState<ApiComment | null>(null);
  const [error, setError] = useState<string | null>(null);

  function submit() {
    const body = draft.trim();
    if (!body || post.isPending) return;

    setError(null);
    post.mutate(
      {
        body,
        // A reply belongs to its parent's moment, not to wherever the player
        // happens to be while it is being typed.
        timestampMs: replyTo || !pinToTime ? null : Math.round(currentT * 1000),
        ...(replyTo ? { parentId: replyTo.id } : {}),
      },
      {
        onSuccess: () => {
          setDraft("");
          setReplyTo(null);
        },
        onError: (e: Error) => setError(e.message),
      },
    );
  }

  return (
    <div className="flex flex-col gap-3.5 pt-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          Comments{comments && comments.length > 0 ? ` · ${countAll(comments)}` : ""}
        </span>
      </div>

      {isPending && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12 w-full rounded-2xl" />
          <Skeleton className="h-12 w-4/5 rounded-2xl" />
        </div>
      )}

      {isError && (
        <span className="text-[12.5px] text-muted-foreground">
          Couldn&apos;t load comments. They&apos;ll reappear on the next refresh.
        </span>
      )}

      {comments?.length === 0 && (
        <span className="text-[13px] text-muted-foreground">
          {allowComments ? "No comments yet." : "Comments are turned off for this video."}
        </span>
      )}

      {comments?.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          canComment={canComment}
          onSeek={onSeek}
          onReply={setReplyTo}
          onEdit={(id, body) => edit.mutate({ commentId: id, body })}
          onDelete={(id) => remove.mutate(id)}
          onToggleReaction={(commentId, emoji, on) => react.mutate({ commentId, emoji, on })}
        />
      ))}

      {canComment && (
        <div className="flex flex-col gap-2 rounded-[20px] border border-border bg-background p-3">
          {replyTo && (
            <div className="flex items-center justify-between gap-2 rounded-full bg-muted px-3 py-1.5">
              <span className="truncate text-[12px] text-muted-foreground">
                Replying to <span className="font-bold">{replyTo.author.name}</span>
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Cancel reply"
                onClick={() => setReplyTo(null)}
                className="size-5 rounded-full"
              >
                <X className="size-3" />
              </Button>
            </div>
          )}

          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, MAX_LENGTH))}
            onKeyDown={(e) => {
              // Enter posts, shift+enter breaks the line. A textarea rather than
              // an input because a comment on a five-minute walkthrough is
              // routinely three sentences.
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={2}
            placeholder={replyTo ? `Reply to ${replyTo.author.name}…` : "Add a comment…"}
            className="resize-none border-none bg-transparent p-1.5 text-sm shadow-none focus-visible:ring-0"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            {!replyTo ? (
              <Button
                variant="outline"
                size="sm"
                aria-pressed={pinToTime}
                onClick={() => setPinToTime((v) => !v)}
                className={cn(
                  "h-8 gap-1.5 rounded-full px-3 text-[12px] font-bold",
                  pinToTime && "border-primary bg-primary-soft text-primary hover:bg-primary-soft",
                )}
              >
                <Clock className="size-3.5" strokeWidth={2.5} />
                {pinToTime ? `At ${formatClock(currentT)}` : "No timestamp"}
              </Button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5">
              {draft.length > MAX_LENGTH - 200 && (
                <span className="font-mono text-[11px] text-muted-foreground">
                  {MAX_LENGTH - draft.length}
                </span>
              )}
              <Button size="sm" onClick={submit} disabled={!draft.trim() || post.isPending}>
                {post.isPending ? "Posting…" : "Post"}
              </Button>
            </div>
          </div>

          {error && <span className="px-1 text-[12px] text-destructive">{error}</span>}
        </div>
      )}

      {/*
        Two different reasons the composer is missing, and saying which one is
        the difference between "sign in" and "there is nothing you can do".
      */}
      {!canComment && allowComments && !signedIn && (
        <div className="flex flex-wrap items-center gap-2.5 rounded-[20px] border border-border bg-muted/50 px-4 py-3">
          <span className="text-[13px] text-muted-foreground">Sign in to join the conversation.</span>
          <Button size="sm" nativeButton={false} render={<Link href="/login" />}>
            Sign in
          </Button>
        </div>
      )}
      {!canComment && allowComments && signedIn && (
        <span className="text-[12.5px] text-muted-foreground">
          You have view-only access to this video.
        </span>
      )}
    </div>
  );
}

function countAll(comments: ApiComment[]): number {
  return comments.reduce((total, comment) => total + 1 + comment.replies.length, 0);
}
