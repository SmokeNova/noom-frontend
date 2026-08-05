"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { CommentsPanel } from "./comments-panel";
import { TranscriptList } from "./transcript-list";
import { ChaptersList } from "./chapters-list";
import { VideoPlayer } from "./video-player";
import { useComments, flattenComments } from "@/lib/comments/use-comments";
import { useWatchTranscript } from "@/lib/transcripts/use-transcript";
import { toChapters, toTranscriptLines } from "@/lib/transcripts/transcript-status";
import { useViewTracking } from "@/lib/views/use-view-tracking";
import { copyText } from "@/lib/share";
import { formatClockMs, formatRelativeTime, plural } from "@/lib/format";
import { watchApi, type ApiWatchVideo } from "@/lib/api/client";

/**
 * The public watch page — the thing a shared link actually opens.
 *
 * Everything on it is real now: the player streams from a presigned URL the
 * access guard authorised, the comments are the same thread the owner sees, and
 * the view is counted (unless the owner is the one watching, which the API
 * decides and answers with a null session id).
 *
 * The transcript and chapters became real in Phase 7, and they are fetched
 * **only when `hasTranscript` says there is one** — a viewer never learns that
 * a transcript is being generated, or that one failed, because both are facts
 * about the owner's activity rather than about the video.
 */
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
  const { data: comments } = useComments(video.slug);
  const { data: transcript } = useWatchTranscript(video.slug, video.hasTranscript);

  const lines = transcript?.transcript ? toTranscriptLines(transcript.transcript.segments) : [];
  const chapters = transcript?.transcript ? toChapters(transcript.transcript.chapters) : [];

  const markers = (comments ? flattenComments(comments) : [])
    .filter((comment) => comment.timestampMs !== null)
    .map((comment) => ({ id: comment.id, t: comment.timestampMs! / 1000 }));

  async function download() {
    setDownloading(true);
    setDownloadError(null);
    try {
      const { url } = await watchApi.download(video.slug);
      // Assigning `location` rather than opening a tab: the response is an
      // attachment, so the browser saves it and never leaves this page. A new
      // tab would flash open and close, and a popup blocker could eat it.
      window.location.href = url;
    } catch {
      setDownloadError("Couldn't start that download. Try again.");
    } finally {
      setDownloading(false);
    }
  }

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
          {/* Only the owner gets a way back into the library — for anyone else
              that button pointed at a page they would be redirected out of. */}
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
            <Button size="sm" nativeButton={false} render={<Link href="/signup" />}>
              Record your own
            </Button>
          )}
        </div>
      </header>

      <div className="mx-auto flex max-w-5xl flex-col gap-5 px-5 py-7 sm:px-6.5">
        <VideoPlayer
          src={video.playbackUrl}
          poster={video.thumbnailUrl}
          status="ready"
          code={video.slug.slice(0, 6).toUpperCase()}
          durationSeconds={Math.round(video.durationMs / 1000)}
          chapters={chapters}
          commentMarkers={markers}
          t={t}
          setT={setT}
          playing={playing}
          setPlaying={setPlaying}
          tracking={tracking}
        />

        <div className="flex flex-col gap-3">
          <h1 className="text-[26px] leading-tight font-extrabold tracking-tight text-wrap-pretty sm:text-[30px]">
            {video.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5">
              {/*
                The one place a viewer sees the owner, and what Settings warns
                the picture is for. It degrades to initials, which is also what
                renders for the ~99% of the internet that a private bucket's
                presigned URL is fine for and the fraction where it has expired
                between render and paint.

                eslint-disable-next-line is on the `img` below: `next/image`
                would cache this signed URL's response past its expiry.
              */}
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
              {formatRelativeTime(video.createdAt)} · {formatClockMs(video.durationMs)} ·{" "}
              {plural(video.viewCount, "view")}
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Button onClick={() => void copyLink()}>{copied ? "Copied" : "Copy link"}</Button>
            {/*
              Only when the owner allowed it, and it asks the API for a URL
              rather than reusing `playbackUrl`.

              This used to be `<a href={playbackUrl} download>`, which does not
              download: the `download` attribute is ignored for a cross-origin
              href, so the browser followed the link and the viewer landed on
              the storage host with their video playing and a bucket URL in the
              address bar. The disposition has to be signed into the response,
              and only the API can sign.
            */}
            {video.allowDownload && video.playbackUrl && (
              <Button
                variant="outline"
                className="gap-2"
                disabled={downloading}
                onClick={() => void download()}
              >
                <Download className="size-3.75" strokeWidth={2.25} />
                {downloading ? "Preparing…" : "Download"}
              </Button>
            )}
          </div>
          {downloadError && (
            <span className="text-[12.5px] font-semibold text-destructive">{downloadError}</span>
          )}

          {/*
            The AI summary wins over the owner's description, for the same reason
            it does in the library: both are prose about the recording, and the
            generated one is the more recent statement about its contents.
          */}
          {(video.summary ?? video.description) && (
            <p className="max-w-[64ch] pt-1 text-[14.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
              {video.summary ?? video.description}
            </p>
          )}
        </div>

        {/*
          Rendered only once the transcript has actually arrived, rather than as
          an empty panel with a spinner. `hasTranscript` already told the page
          whether one exists, so there is no state here where "loading" and
          "there isn't one" look the same.
        */}
        {video.hasTranscript && (lines.length > 0 || chapters.length > 0) && (
          <div className="flex flex-wrap items-start gap-4">
            {chapters.length > 0 && (
              <div className="flex min-w-0 flex-1 basis-[240px] flex-col gap-3 rounded-[22px] border border-border bg-card p-4.5">
                <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                  Chapters
                </span>
                <ChaptersList chapters={chapters} activeT={t} onSeek={setT} compact />
              </div>
            )}
            {lines.length > 0 && (
              <div className="flex min-w-0 flex-1 basis-[320px] flex-col gap-3 rounded-[22px] border border-border bg-card p-4.5">
                <span className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                  Transcript
                </span>
                <div className="max-h-[420px] overflow-y-auto">
                  <TranscriptList lines={lines} activeT={t} onSeek={setT} />
                </div>
              </div>
            )}
          </div>
        )}

        <div className="rounded-[22px] border border-border bg-card p-4.5">
          <CommentsPanel
            slug={video.slug}
            canComment={video.canComment}
            allowComments={video.allowComments}
            signedIn={signedIn}
            currentT={t}
            onSeek={setT}
          />
        </div>
      </div>
    </div>
  );
}
