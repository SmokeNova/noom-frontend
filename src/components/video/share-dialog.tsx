"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Code2, Copy, Link2, Lock } from "lucide-react";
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
import { cn } from "@/lib/utils";
import type { Video, VideoPrivacy } from "@/lib/types";

const PRIVACY_OPTIONS = [
  {
    id: "link" as const,
    label: "Anyone with the link",
    hint: "Unlisted and available without signing in.",
    icon: Link2,
  },
  {
    id: "private" as const,
    label: "Only me",
    hint: "The share link will no longer open for viewers.",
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
  const router = useRouter();
  const [privacy, setPrivacy] = useState<VideoPrivacy>(video.privacy);
  const [allowDownload, setAllowDownload] = useState(
    video.allowDownload ?? false,
  );
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<"link" | "embed" | null>(null);

  const shareUrl = mounted
    ? shareUrlFor(video.slug)
    : relativeShareUrl(video.slug);
  const embedSnippet = mounted
    ? `<iframe src="${window.location.origin}/embed/${video.slug}" width="640" height="360" frameborder="0" allowfullscreen></iframe>`
    : "";

  async function save(patch: Parameters<typeof videosApi.update>[1]) {
    setSaving(true);
    setError(null);
    try {
      await videosApi.update(video.id, patch);
      setDirty(true);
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
    setCopied(null);
    await save({ visibility: next }).catch(() => setPrivacy(previous));
  }

  async function copy(value: string, kind: "link" | "embed") {
    if (!(await copyText(value))) {
      setError(
        "Your browser blocked the clipboard. Try selecting and copying the link manually.",
      );
      return;
    }
    setCopied(kind);
    window.setTimeout(
      () => setCopied((current) => (current === kind ? null : current)),
      1500,
    );
  }

  function close() {
    onOpenChange(false);
    if (dirty) router.refresh();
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
              Share video
            </span>
            <span className="text-[13px] text-muted-foreground">
              Choose one clear access rule for this recording.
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
                Viewers can save a copy when link sharing is on.
              </span>
            </div>
            <Switch
              id="allow-download"
              checked={allowDownload}
              disabled={saving}
              onCheckedChange={(next) => {
                setAllowDownload(next);
                void save({ allowDownload: next }).catch(() =>
                  setAllowDownload(!next),
                );
              }}
            />
          </div>

          <div className="flex flex-col gap-2">
            <div
              className={cn(
                "flex min-h-12 items-center gap-2.5 rounded-full pr-1.5 pl-4.5",
                privacy === "link" ? "bg-primary-soft" : "bg-muted",
              )}
            >
              <span
                className={cn(
                  "min-w-0 flex-1 truncate font-mono text-[13px]",
                  privacy === "link" ? "text-primary" : "text-muted-foreground",
                )}
                title={shareUrl}
              >
                {withoutScheme(shareUrl)}
              </span>
              <Button
                size="sm"
                className="h-9 flex-none"
                disabled={privacy !== "link"}
                onClick={() => void copy(shareUrl, "link")}
              >
                <Copy className="size-3.5" />
                {copied === "link" ? "Copied" : "Copy link"}
              </Button>
            </div>
            {privacy === "private" && (
              <span className="px-1 text-[11.5px] text-muted-foreground">
                Only you can open this video. Switch to link sharing before
                sending it.
              </span>
            )}
          </div>

          {privacy === "link" && (
            <Button
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => void copy(embedSnippet, "embed")}
            >
              <Code2 className="size-3.5" />
              {copied === "embed" ? "Embed copied" : "Copy embed code"}
            </Button>
          )}

          {error && (
            <span className="text-[12.5px] font-semibold text-destructive">
              {error}
            </span>
          )}

          <div className="flex gap-2.5 border-t border-border pt-4">
            {privacy === "link" ? (
              <Button
                variant="outline"
                className="min-w-0 flex-1"
                size="lg"
                nativeButton={false}
                render={<Link href={relativeShareUrl(video.slug)} />}
              >
                Open link
              </Button>
            ) : (
              <Button
                variant="outline"
                className="min-w-0 flex-1"
                size="lg"
                disabled
              >
                Link is private
              </Button>
            )}
            <Button className="min-w-0 flex-1" size="lg" onClick={close}>
              Done
            </Button>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
