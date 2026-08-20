"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { TranscriptList } from "./transcript-list";
import { ChaptersList } from "./chapters-list";
import { VideoPlayer } from "./video-player";
import { useWatchTranscript } from "@/lib/transcripts/use-transcript";
import {
  toChapters,
  toTranscriptLines,
} from "@/lib/transcripts/transcript-status";
import { useViewTracking } from "@/lib/views/use-view-tracking";
import { copyText } from "@/lib/share";
import { formatClockMs, formatRelativeTime, plural } from "@/lib/format";
import { watchApi, type ApiWatchVideo } from "@/lib/api/client";

export function PublicVideoView({
  video,
  signedIn,
}: {
  video: ApiWatchVideo;
  signedIn: boolean;
}) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const tracking = useViewTracking(video.slug, true);
  const { data: transcript } = useWatchTranscript(
    video.slug,
    video.hasTranscript,
  );
  const lines = transcript?.transcript
    ? toTranscriptLines(transcript.transcript.segments)
    : [];
  const chapters = transcript?.transcript
    ? toChapters(transcript.transcript.chapters)
    : [];

  async function download() {
    setDownloading(true);
    setDownloadError(null);
    try {
      const { url } = await watchApi.download(video.slug);
      window.location.href = url;
    } catch {
      setDownloadError("Couldn't start that download. Try again.");
    } finally {
      setDownloading(false);
    }
  }

  async function copyLink() {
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
          {video.role === "owner" && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href={`/library/${video.id}`} />}
            >
              <Pencil className="size-3.5" strokeWidth={2.25} />
              Owner view
            </Button>
          )}
          {!signedIn && (
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/signup" />}
            >
              Record your own
            </Button>
          )}
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-5 py-7 sm:px-6.5">
        <VideoPlayer
          src={video.playbackUrl}
          poster={video.thumbnailUrl}
          status="ready"
          code={video.slug.slice(0, 6).toUpperCase()}
          durationSeconds={Math.round(video.durationMs / 1000)}
          chapters={chapters}
          t={t}
          setT={setT}
          playing={playing}
          setPlaying={setPlaying}
          tracking={tracking}
        />

        <div className="flex flex-col gap-3 rounded-[22px] border border-border bg-card p-5 sm:p-6">
          <h1 className="text-[26px] leading-tight font-extrabold tracking-tight text-wrap-pretty sm:text-[30px]">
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
              <span className="text-sm font-bold">{video.owner.name}</span>
            </div>
            <span className="font-mono text-[12.5px] text-muted-foreground">
              {formatRelativeTime(video.createdAt)} ·{" "}
              {formatClockMs(video.durationMs)} ·{" "}
              {plural(video.viewCount, "view")}
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Button onClick={() => void copyLink()}>
              {copied ? "Copied" : "Copy link"}
            </Button>
            {video.allowDownload && video.playbackUrl && (
              <Button
                variant="outline"
                disabled={downloading}
                onClick={() => void download()}
              >
                <Download className="size-3.75" strokeWidth={2.25} />
                {downloading ? "Preparing…" : "Download"}
              </Button>
            )}
          </div>
          {downloadError && (
            <span className="text-[12.5px] font-semibold text-destructive">
              {downloadError}
            </span>
          )}
          {(video.summary ?? video.description) && (
            <p className="max-w-[64ch] pt-1 text-[14.5px] leading-[1.65] text-muted-foreground text-wrap-pretty">
              {video.summary ?? video.description}
            </p>
          )}
        </div>

        {video.hasTranscript && (lines.length > 0 || chapters.length > 0) && (
          <div className="flex flex-wrap items-start gap-4">
            {chapters.length > 0 && (
              <section className="flex min-w-0 flex-1 basis-[240px] flex-col gap-3 rounded-[22px] border border-border bg-card p-4.5">
                <h2 className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                  Chapters
                </h2>
                <ChaptersList
                  chapters={chapters}
                  activeT={t}
                  onSeek={setT}
                  compact
                />
              </section>
            )}
            {lines.length > 0 && (
              <section className="flex min-w-0 flex-1 basis-[320px] flex-col gap-3 rounded-[22px] border border-border bg-card p-4.5">
                <h2 className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                  Transcript
                </h2>
                <div className="max-h-[420px] overflow-y-auto">
                  <TranscriptList lines={lines} activeT={t} onSeek={setT} />
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
