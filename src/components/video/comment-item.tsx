"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatClockMs, formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ApiComment } from "@/lib/api/client";
import { ReactionBar } from "./reaction-bar";

/**
 * One comment, with its replies underneath.
 *
 * `body` is rendered as **text**, through React's normal escaping, and that is
 * the whole XSS story for this feature (§10.2): the API stores plain text and
 * this component never reaches for `dangerouslySetInnerHTML`. If linkifying is
 * ever wanted, it has to be done by splitting the string and rendering `<a>`
 * elements — never by turning it into markup.
 */
export function CommentItem({
  comment,
  canComment,
  isReply = false,
  onSeek,
  onReply,
  onEdit,
  onDelete,
  onToggleReaction,
}: {
  comment: ApiComment;
  canComment: boolean;
  isReply?: boolean;
  onSeek: (seconds: number) => void;
  onReply: (comment: ApiComment) => void;
  onEdit: (commentId: string, body: string) => void;
  onDelete: (commentId: string) => void;
  onToggleReaction: (commentId: string, emoji: string, on: boolean) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.body);

  function saveEdit() {
    const body = draft.trim();
    if (!body || body === comment.body) {
      setEditing(false);
      return;
    }
    onEdit(comment.id, body);
    setEditing(false);
  }

  return (
    <div className="flex items-start gap-3">
      {/*
        Replies are already inset by their parent's avatar column, so a second
        indent here would step them twice as far in as the thread is deep.
      */}
      <div
        className={cn(
          "flex flex-none items-center justify-center rounded-full border border-border bg-muted font-extrabold",
          isReply ? "size-7 text-[10.5px]" : "size-8.5 text-[11.5px]",
        )}
      >
        {comment.author.initials}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[13.5px] font-bold">{comment.author.name}</span>

          {comment.timestampMs !== null && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSeek(Math.floor(comment.timestampMs! / 1000))}
              className="h-auto rounded-full bg-primary-soft px-2.5 py-0.5 font-mono text-[11px] text-primary hover:bg-primary-soft"
            >
              {formatClockMs(comment.timestampMs)}
            </Button>
          )}

          <span className="font-mono text-[11px] text-muted-foreground">
            {formatRelativeTime(comment.createdAt)}
            {comment.editedAt && " · edited"}
          </span>
        </div>

        {editing ? (
          <div className="flex flex-col gap-2">
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={3}
              className="text-sm"
              autoFocus
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={saveEdit}>
                Save
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setDraft(comment.body);
                  setEditing(false);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-sm leading-[1.55] whitespace-pre-wrap text-muted-foreground text-wrap-pretty">
            {comment.body}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <ReactionBar
            reactions={comment.reactions}
            canReact={canComment}
            onToggle={(emoji, on) => onToggleReaction(comment.id, emoji, on)}
          />

          {/* Only top-level comments can be replied to — threading is one level. */}
          {canComment && !isReply && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onReply(comment)}
              className="h-7 rounded-full px-2.5 text-[12px] font-bold text-muted-foreground"
            >
              Reply
            </Button>
          )}

          {comment.canEdit && !editing && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditing(true)}
              className="h-7 rounded-full px-2.5 text-[12px] font-bold text-muted-foreground"
            >
              Edit
            </Button>
          )}

          {comment.canDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(comment.id)}
              className="h-7 rounded-full px-2.5 text-[12px] font-bold text-destructive"
            >
              Delete
            </Button>
          )}
        </div>

        {comment.replies.length > 0 && (
          <div className="flex flex-col gap-3.5 pt-1.5">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                canComment={canComment}
                isReply
                onSeek={onSeek}
                onReply={onReply}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleReaction={onToggleReaction}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
