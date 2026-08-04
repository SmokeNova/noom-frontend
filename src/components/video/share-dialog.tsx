"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useIsClient } from "@/hooks/use-is-client";
import { copyText, relativeShareUrl, shareUrlFor, withoutScheme } from "@/lib/share";
import { cn } from "@/lib/utils";
import type { Video, VideoPrivacy } from "@/lib/types";

const PRIVACY_OPTIONS: { id: VideoPrivacy; label: string; hint: string }[] = [
  { id: "private", label: "Only me", hint: "Nobody else can open the link." },
  { id: "link", label: "Anyone with the link", hint: "Public. No sign-in needed." },
  { id: "emails", label: "Specific emails", hint: "Only these accounts, after they sign in." },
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
  const [privacy, setPrivacy] = useState<VideoPrivacy>(video.privacy);
  const [emails, setEmails] = useState<string[]>([]);
  const [emailDraft, setEmailDraft] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  /**
   * The absolute URL only exists once there is a `window` to read the origin
   * from, so the first render shows the path. That render is never seen: the
   * dialog's content is not mounted until it opens, which is long after
   * hydration.
   */
  const shareUrl = mounted ? shareUrlFor(video.slug) : relativeShareUrl(video.slug);

  function addEmail() {
    const v = emailDraft.trim();
    if (!v) return;
    setEmails((e) => [...e, v]);
    setEmailDraft("");
  }

  async function copyLink() {
    const ok = await copyText(shareUrl);
    setCopyState(ok ? "copied" : "failed");
    window.setTimeout(() => setCopyState("idle"), ok ? 1400 : 3000);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[500px] rounded-3xl p-6.5">
        <DialogTitle className="sr-only">Share {video.title}</DialogTitle>
        <div className="flex flex-col gap-1">
          <span className="text-[21px] font-extrabold tracking-tight">Share</span>
          <span className="text-[13px] text-muted-foreground">Who gets to watch this.</span>
        </div>

        <div className="flex flex-col gap-2">
          {PRIVACY_OPTIONS.map((opt) => {
            const active = privacy === opt.id;
            return (
              <Button
                key={opt.id}
                variant="outline"
                onClick={() => setPrivacy(opt.id)}
                className={cn(
                  "h-auto justify-start gap-3 rounded-[20px] border-2 px-3.5 py-3.5 text-left whitespace-normal",
                  active ? "border-primary bg-primary-soft hover:bg-primary-soft" : "border-border"
                )}
              >
                <span
                  className={cn(
                    "flex size-5 flex-none items-center justify-center rounded-full border-2",
                    active ? "border-primary" : "border-border"
                  )}
                >
                  {active && <span className="size-2.5 rounded-full bg-primary" />}
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14.5px] font-bold">{opt.label}</span>
                  <span className="text-[12.5px] text-muted-foreground">{opt.hint}</span>
                </div>
              </Button>
            );
          })}
        </div>

        {/*
          Said plainly rather than implied. Visibility and the access list are
          Phase 4 (§20) and nothing here reaches the API yet — a selector that
          quietly discards the choice is worse than one that admits it, and the
          seeded fake addresses that used to sit below read as a real grant list
          somebody had already been given.
        */}
        <span className="text-wrap-pretty -mt-1 text-[11.5px] text-muted-foreground">
          Sharing controls aren&apos;t wired up yet — the link below works, and every video is
          reachable by anyone who has it.
        </span>

        {privacy === "emails" && (
          <div className="flex flex-col gap-2.5 rounded-2xl border border-border bg-background p-4">
            <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
              Allowed accounts
            </span>
            <div className="flex flex-wrap gap-1.5">
              {emails.length === 0 && (
                <span className="text-[12px] text-muted-foreground">Nobody yet.</span>
              )}
              {emails.map((email, i) => (
                <span
                  key={email + i}
                  className="inline-flex h-8 items-center gap-2 rounded-full border border-border bg-card pr-1.5 pl-3.5 text-[12.5px] font-semibold"
                >
                  {email}
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setEmails((e) => e.filter((_, j) => j !== i))}
                    aria-label={`Remove ${email}`}
                    className="size-4.5 rounded-full bg-muted text-[11px] text-muted-foreground"
                  >
                    ×
                  </Button>
                </span>
              ))}
            </div>
            <div className="flex h-[42px] items-center gap-2 rounded-full border border-border bg-card pr-1.5 pl-3.5">
              <input
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addEmail())}
                placeholder="name@company.com"
                className="flex-1 border-none bg-transparent text-[13.5px] font-medium outline-none placeholder:text-muted-foreground"
              />
              <Button size="sm" className="h-8" onClick={addEmail}>
                Add
              </Button>
            </div>
            <span className="text-[12px] text-muted-foreground">
              They sign in with this email to watch. Nobody else gets in.
            </span>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <div className="flex h-12 items-center gap-2.5 rounded-full bg-primary-soft pr-1.5 pl-4.5">
            <span
              className="min-w-0 flex-1 truncate font-mono text-[13px] text-primary"
              title={shareUrl}
            >
              {withoutScheme(shareUrl)}
            </span>
            <Button size="sm" className="h-9 flex-none" onClick={() => void copyLink()}>
              {copyState === "copied" ? "Copied" : copyState === "failed" ? "Failed" : "Copy link"}
            </Button>
          </div>
          {copyState === "failed" && (
            <span className="px-1 text-[11.5px] font-semibold text-destructive">
              Your browser blocked the clipboard — select the link above and copy it manually.
            </span>
          )}
        </div>

        <div className="flex gap-2.5">
          <Button
            variant="outline"
            className="min-w-0 flex-1"
            size="lg"
            nativeButton={false}
            render={<Link href={relativeShareUrl(video.slug)} />}
          >
            Open link
          </Button>
          <Button className="min-w-0 flex-1" size="lg" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
