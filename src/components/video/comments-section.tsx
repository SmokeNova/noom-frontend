"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatClock, CURRENT_USER } from "@/lib/mock-data";
import type { Comment } from "@/lib/types";

export function CommentsSection({
  initialComments,
  currentT,
}: {
  initialComments: Comment[];
  currentT: number;
}) {
  const [comments, setComments] = useState(initialComments);
  const [draft, setDraft] = useState("");

  function post() {
    const body = draft.trim();
    if (!body) return;
    setComments((c) => [
      ...c,
      {
        id: `local-${Date.now()}`,
        initials: CURRENT_USER.initials,
        name: CURRENT_USER.name,
        atSeconds: currentT,
        body,
      },
    ]);
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-3.5 pt-1.5">
      <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
        Comments
      </span>
      {comments.map((c) => (
        <div key={c.id} className="flex items-start gap-3">
          <div className="flex size-8.5 flex-none items-center justify-center rounded-full border border-border bg-muted text-[11.5px] font-extrabold">
            {c.initials}
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5">
              <span className="text-[13.5px] font-bold">{c.name}</span>
              <span className="rounded-full bg-primary-soft px-2.5 py-0.5 font-mono text-[11px] text-primary">
                {formatClock(c.atSeconds)}
              </span>
            </div>
            <span className="text-sm leading-[1.5] text-muted-foreground">{c.body}</span>
          </div>
        </div>
      ))}
      <div className="flex h-[46px] items-center gap-2.5 rounded-full border border-border bg-background pr-1.5 pl-4.5">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), post())}
          placeholder={`Comment at ${formatClock(currentT)}`}
          className="flex-1 border-none bg-transparent text-sm font-medium outline-none placeholder:text-muted-foreground"
        />
        <Button size="sm" className="h-8.5" onClick={post}>
          Post
        </Button>
      </div>
    </div>
  );
}
