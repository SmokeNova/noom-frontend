"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { TranscriptList } from "./transcript-list";
import { ChaptersList } from "./chapters-list";
import { VideoPlayer } from "./video-player";
import { VideoDetailLayout, VideoDetailTabs } from "./video-detail-layout";
import { VideoDownloadButton } from "./video-download-button";
import { useWatchTranscript } from "@/lib/transcripts/use-transcript";
import {
  toChapters,
  toTranscriptLines,
} from "@/lib/transcripts/transcript-status";
import { useViewTracking } from "@/lib/views/use-view-tracking";
import { copyText } from "@/lib/share";
import { formatClockMs, formatRelativeTime, plural } from "@/lib/format";
import { notify } from "@/lib/toast";
import type { ApiWatchVideo } from "@/lib/api/client";

export function PublicVideoView({
  video,
  signedIn,
  supportSession = false,
}: {
  video: ApiWatchVideo;
  signedIn: boolean;
  supportSession?: boolean;
}) {
  const [t, setT] = useState(0);
  const [copied, setCopied] = useState(false);
  const tracking = useViewTracking(video.slug, !supportSession);
  const {
    data: transcript,
    isPending: transcriptPending,
    isError: transcriptError,
  } = useWatchTranscript(video.slug, video.hasTranscript);
  const lines = transcript?.transcript
    ? toTranscriptLines(transcript.transcript.segments)
    : [];
  const chapters = transcript?.transcript
    ? toChapters(transcript.transcript.chapters)
    : [];

  async function copyLink() {
    if (!(await copyText(window.location.href))) {
      notify.error("Couldn’t copy the link.", {
        description:
          "Your browser blocked clipboard access. Copy the address from the browser bar instead.",
        id: "public-copy-failed",
      });
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  const transcriptContent =
    lines.length > 0 ? (
      <TranscriptList lines={lines} activeT={t} onSeek={setT} />
    ) : (
      <ReadOnlyEmptyState>
        {!video.hasTranscript
          ? "This recording doesn't have a transcript."
          : transcriptPending
            ? "Loading transcript…"
            : transcriptError
              ? "The transcript couldn't be loaded."
              : "The transcript is not available yet."}
      </ReadOnlyEmptyState>
    );

  return (
    <div className="min-h-dvh bg-muted/40">
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-5 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark size={26} />
          <BrandWordmark className="text-[16.5px]" />
        </Link>
        <div className="flex items-center gap-2.5">
          {!signedIn && (
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/signup" />}
            >
              Create a recording
            </Button>
          )}
        </div>
      </header>

      <main>
        <VideoDetailLayout
          className="py-7"
          actions={
            <>
              <Button onClick={() => void copyLink()}>
                {copied ? "Copied" : "Copy link"}
              </Button>
              {!supportSession && video.allowDownload && video.playbackUrl && (
                <VideoDownloadButton slug={video.slug} variant="outline" />
              )}
            </>
          }
          primary={
            <>
              <VideoPlayer
                src={video.playbackUrl}
                poster={video.thumbnailUrl}
                status="ready"
                code={video.slug.slice(0, 6).toUpperCase()}
                durationSeconds={Math.round(video.durationMs / 1000)}
                chapters={chapters}
                t={t}
                setT={setT}
                tracking={tracking}
              />

              <div className="flex flex-col gap-2.5">
                <h1 className="text-[24px] leading-tight font-extrabold tracking-tight text-wrap-pretty sm:text-[29px]">
                  {video.title}
                </h1>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2.5">
                    {video.owner.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={video.owner.avatarUrl}
                        alt=""
                        width={32}
                        height={32}
                        className="size-8 rounded-full border border-border object-cover"
                      />
                    ) : (
                      <div className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-[11.5px] font-extrabold">
                        {video.owner.initials}
                      </div>
                    )}
                    <span className="text-sm font-bold">
                      {video.owner.name}
                    </span>
                  </div>
                  <span className="font-mono text-[12.5px] text-muted-foreground">
                    {formatRelativeTime(video.createdAt)} ·{" "}
                    {formatClockMs(video.durationMs)} ·{" "}
                    {plural(video.viewCount, "view")}
                  </span>
                </div>

                {(video.summary ?? video.description) && (
                  <p className="max-w-[64ch] pt-1 text-[14.5px] leading-[1.65] text-muted-foreground text-wrap-pretty">
                    {video.summary ?? video.description}
                  </p>
                )}
              </div>
            </>
          }
          sidebar={
            <VideoDetailTabs
              defaultValue="transcript"
              tabs={[
                {
                  value: "transcript",
                  label: "Transcript",
                  content: transcriptContent,
                },
                {
                  value: "chapters",
                  label: "Chapters",
                  content:
                    chapters.length > 0 ? (
                      <ChaptersList
                        chapters={chapters}
                        activeT={t}
                        onSeek={setT}
                      />
                    ) : (
                      <ReadOnlyEmptyState>
                        This recording doesn&apos;t have chapters.
                      </ReadOnlyEmptyState>
                    ),
                },
              ]}
            />
          }
        />
      </main>
    </div>
  );
}

function ReadOnlyEmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="px-4 py-10 text-center text-[13px] text-muted-foreground text-wrap-pretty">
      {children}
    </div>
  );
}
