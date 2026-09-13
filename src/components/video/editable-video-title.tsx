"use client";

import { useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { videosApi } from "@/lib/api/client";
import { messageOf, notify } from "@/lib/toast";
import { useAppDataInvalidation } from "@/lib/queries/use-app-data-invalidation";

/** An owner-only title that becomes an inline editor on demand. */
export function EditableVideoTitle({
  videoId,
  title,
}: {
  videoId: string;
  title: string;
}) {
  const { video: invalidateVideo } = useAppDataInvalidation();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(title);
  const [saving, setSaving] = useState(false);

  function discard() {
    setDraft(title);
    setEditing(false);
  }

  async function save() {
    const nextTitle = draft.trim();
    if (!nextTitle) {
      notify.error("A recording needs a title.", {
        description: "Enter a title or discard this edit.",
        id: `video-title-empty-${videoId}`,
      });
      return;
    }
    if (nextTitle === title) {
      setEditing(false);
      return;
    }

    setSaving(true);
    try {
      await videosApi.update(videoId, { title: nextTitle });
      await invalidateVideo(videoId);
      setEditing(false);
      notify.success("Recording title updated.", {
        id: `video-title-updated-${videoId}`,
      });
    } catch (error) {
      notify.error("Couldn’t update the recording title.", {
        description: messageOf(error, "Try again in a moment."),
        id: `video-title-failed-${videoId}`,
      });
    } finally {
      setSaving(false);
    }
  }

  if (editing) {
    return (
      <div className="flex min-w-0 items-center gap-2">
        <Input
          autoFocus
          value={draft}
          maxLength={200}
          aria-label="Recording title"
          className="h-11 min-w-0 flex-1 rounded-full px-4 text-[18px] font-extrabold tracking-tight sm:text-[21px]"
          disabled={saving}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void save();
            if (event.key === "Escape") discard();
          }}
        />
        <Button
          size="icon"
          className="size-10 rounded-full"
          aria-label="Save title"
          title="Save title"
          disabled={saving}
          onClick={() => void save()}
        >
          <Check className="size-4" strokeWidth={2.5} />
        </Button>
        <Button
          size="icon"
          variant="outline"
          className="size-10 rounded-full"
          aria-label="Discard title edit"
          title="Discard title edit"
          disabled={saving}
          onClick={discard}
        >
          <X className="size-4" strokeWidth={2.5} />
        </Button>
      </div>
    );
  }

  return (
    <div className="group flex min-w-0 items-center gap-2">
      <h1 className="min-w-0 text-[24px] leading-tight font-extrabold tracking-tight text-wrap-pretty sm:text-[29px]">
        {title}
      </h1>
      <Button
        size="icon"
        variant="ghost"
        className="size-8 flex-none rounded-full opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
        aria-label="Edit recording title"
        title="Edit title"
        onClick={() => {
          setDraft(title);
          setEditing(true);
        }}
      >
        <Pencil className="size-3.5" strokeWidth={2.25} />
      </Button>
    </div>
  );
}
