"use client";

import { useState } from "react";
import Link from "next/link";
import { Play, ThumbsUp, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { ChaptersList } from "./chapters-list";
import { TranscriptList } from "./transcript-list";
import { MOCK_AUTHOR } from "@/lib/mock-data";
import { copyText } from "@/lib/share";
import type { Chapter, TranscriptLine, Video } from "@/lib/types";

export function PublicVideoView({
  video,
  transcript,
  chapters,
}: {
  video: Video;
  transcript: TranscriptLine[];
  chapters: Chapter[];
}) {
  const [t, setT] = useState(0);
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    // This page *is* the share link, so there is nothing to construct.
    if (!(await copyText(window.location.href))) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="min-h-dvh bg-muted/40">
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-5 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark size={26} />
          <BrandWordmark className="text-[16.5px]" />
        </Link>
        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" nativeButton={false} render={<Link href={`/library/${video.id}`} />}>
            Back to owner view
          </Button>
          <Button size="sm" nativeButton={false} render={<Link href="/login" />}>
            Record your own
          </Button>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-7 sm:px-6.5">
        <div className="flex flex-wrap items-start gap-5">
          <div className="flex min-w-0 flex-1 basis-[420px] flex-col gap-4">
            <div className="relative overflow-hidden rounded-[22px] bg-[#0c0c10]">
              <Button
                variant="ghost"
                className="bg-scan-dark aspect-video h-auto w-full rounded-none hover:bg-scan-dark"
                aria-label="Play video"
              >
                <span className="flex size-18.5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
                  <Play className="ml-1 size-6.5 fill-current" />
                </span>
              </Button>
            </div>

            <div className="flex flex-col gap-3">
              <h1 className="text-[26px] leading-tight font-extrabold tracking-tight text-wrap-pretty sm:text-[30px]">
                {video.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-[11.5px] font-extrabold">
                    {MOCK_AUTHOR.initials}
                  </div>
                  <span className="text-sm font-bold">{MOCK_AUTHOR.name}</span>
                </div>
                <span className="font-mono text-[12.5px] text-muted-foreground">
                  {video.createdAtLabel} · {video.durationLabel}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button variant="outline" className="gap-2">
                  <ThumbsUp className="size-3.75" strokeWidth={2.25} />
                  Nice one
                </Button>
                <Button variant="outline" className="gap-2">
                  <MessageCircle className="size-3.75" strokeWidth={2.25} />
                  Comment
                </Button>
                <Button onClick={() => void copyLink()}>{copied ? "Copied" : "Copy link"}</Button>
              </div>
              <p className="max-w-[64ch] pt-1 text-[14.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
                {video.summary}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 basis-[280px] flex-col gap-3.5">
            <div className="flex flex-col gap-2.5 rounded-[22px] border border-border bg-card p-3.5">
              <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                Chapters
              </span>
              <ChaptersList chapters={chapters} activeT={t} onSeek={setT} compact />
            </div>
            <div className="flex max-h-65 flex-col gap-2 overflow-y-auto rounded-[22px] border border-border bg-card p-3.5">
              <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                Transcript
              </span>
              <TranscriptList lines={transcript} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
