"use client";

import { useState } from "react";
import { Copy, Link2, Lock } from "lucide-react";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useIsClient } from "@/hooks/use-is-client";
import { videosApi } from "@/lib/api/client";
import {
  copyText,
  relativeShareUrl,
  shareUrlFor,
  withoutScheme,
} from "@/lib/share";
import { notify } from "@/lib/toast";
import { useAppDataInvalidation } from "@/lib/queries/use-app-data-invalidation";
import { cn } from "@/lib/utils";
import type { Video, VideoPrivacy } from "@/lib/types";

const PRIVACY_OPTIONS = [
  {
    id: "link" as const,
    label: "Anyone with the link",
    hint: "Anyone with the link can watch without signing in.",
    icon: Link2,
  },
  {
    id: "private" as const,
    label: "Only me",
    hint: "Only you can open this recording.",
    icon: Lock,
  },
];

export function ShareDialog({
  video,
  open,
  onOpenChange,
}: {
  video: Video;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const mounted = useIsClient();
  const { video: invalidateVideo } = useAppDataInvalidation();
  const [privacy, setPrivacy] = useState<VideoPrivacy>(video.privacy);
  const [allowDownload, setAllowDownload] = useState(
    video.allowDownload ?? false,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const shareUrl = mounted
    ? shareUrlFor(video.slug)
    : relativeShareUrl(video.slug);

  async function save(
    patch: Parameters<typeof videosApi.update>[1],
    notification: { title: string; id: string },
  ) {
    setSaving(true);
    setError(null);
    try {
      await videosApi.update(video.id, patch);
      await invalidateVideo(video.id);
      notify.success(notification.title, { id: notification.id });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Couldn't save that change.",
      );
      throw cause;
    } finally {
      setSaving(false);
    }
  }

  async function changePrivacy(next: VideoPrivacy) {
    if (next === privacy || saving) return;
    const previous = privacy;
    setPrivacy(next);
    setCopied(false);
    await save(
      { visibility: next },
      {
        title:
          next === "link"
            ? "Shared with anyone who has the link."
            : "Recording is now private.",
        id: `video-privacy-${video.id}`,
      },
    ).catch(() => setPrivacy(previous));
  }

  async function copy(value: string) {
    if (!(await copyText(value))) {
      setError(
        "Your browser blocked the clipboard. Try selecting and copying the link manually.",
      );
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  function close() {
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
    >
      <DialogContent className="max-w-[500px] gap-0 rounded-3xl p-0">
        <DialogBody className="p-6.5">
          <DialogTitle className="sr-only">Share {video.title}</DialogTitle>
          <div className="flex flex-col gap-1">
            <span className="text-[21px] font-extrabold tracking-tight">
              Share recording
            </span>
            <span className="text-[13px] text-muted-foreground">
              Choose who can open this recording.
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {PRIVACY_OPTIONS.map((option) => {
              const active = privacy === option.id;
              const Icon = option.icon;
              return (
                <Button
                  key={option.id}
                  variant="outline"
                  disabled={saving}
                  aria-pressed={active}
                  onClick={() => void changePrivacy(option.id)}
                  className={cn(
                    "h-auto justify-start gap-3 rounded-[20px] border-2 px-3.5 py-3.5 text-left whitespace-normal",
                    active
                      ? "border-primary bg-primary-soft hover:bg-primary-soft"
                      : "border-border",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-9 flex-none items-center justify-center rounded-xl",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    <Icon className="size-4" strokeWidth={2.25} />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[14.5px] font-bold">
                      {option.label}
                    </span>
                    <span className="text-[12.5px] font-medium text-muted-foreground">
                      {option.hint}
                    </span>
                  </span>
                </Button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background p-4">
            <div className="flex flex-col gap-0.5">
              <Label
                htmlFor="allow-download"
                className="text-[13.5px] font-bold"
              >
                Allow download
              </Label>
              <span className="text-[11.5px] text-muted-foreground">
                People with the link can download the recording.
              </span>
            </div>
            <Switch
              id="allow-download"
              checked={allowDownload}
              disabled={saving}
              onCheckedChange={(next) => {
                setAllowDownload(next);
                void save(
                  { allowDownload: next },
                  {
                    title: next ? "Downloads enabled." : "Downloads disabled.",
                    id: `video-downloads-${video.id}`,
                  },
                ).catch(() => setAllowDownload(!next));
              }}
            />
          </div>

          {privacy === "link" && (
            <div className="flex min-h-12 items-center gap-2.5 rounded-full bg-primary-soft pr-1.5 pl-4.5">
              <span
                className="min-w-0 flex-1 truncate font-mono text-[13px] text-primary"
                title={shareUrl}
              >
                {withoutScheme(shareUrl)}
              </span>
              <Button
                size="sm"
                className="h-9 flex-none"
                onClick={() => void copy(shareUrl)}
              >
                <Copy className="size-3.5" />
                {copied ? "Copied" : "Copy link"}
              </Button>
            </div>
          )}

          {error && (
            <span className="text-[12.5px] font-semibold text-destructive">
              {error}
            </span>
          )}

          <div className="border-t border-border pt-4">
            <Button className="w-full" size="lg" onClick={close}>
              Done
            </Button>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
