"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { CommentsPanel } from "./comments-panel";
import { VideoPlayer } from "./video-player";
import { useComments, flattenComments } from "@/lib/comments/use-comments";
import { useViewTracking } from "@/lib/views/use-view-tracking";
import { copyText } from "@/lib/share";
import { formatClockMs, formatRelativeTime } from "@/lib/format";
import type { ApiWatchVideo } from "@/lib/api/client";

/**
 * The public watch page — the thing a shared link actually opens.
 *
 * Everything on it is real now: the player streams from a presigned URL the
 * access guard authorised, the comments are the same thread the owner sees, and
 * the view is counted (unless the owner is the one watching, which the API
 * decides and answers with a null session id).
 *
 * It deliberately does **not** show a transcript or chapters. Those are Phase 7,
 * and the mock payload that used to sit here read as a real transcript of a
 * video it had nothing to do with — a placeholder that lies is worse than a
 * panel that is not there yet.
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

  const tracking = useViewTracking(video.slug, true);
  const { data: comments } = useComments(video.slug);

  const markers = (comments ? flattenComments(comments) : [])
    .filter((comment) => comment.timestampMs !== null)
    .map((comment) => ({ id: comment.id, t: comment.timestampMs! / 1000 }));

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
          chapters={[]}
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
              <div className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-[11.5px] font-extrabold">
                {video.owner.initials}
              </div>
              <span className="text-sm font-bold">{video.owner.name}</span>
            </div>
            <span className="font-mono text-[12.5px] text-muted-foreground">
              {formatRelativeTime(video.createdAt)} · {formatClockMs(video.durationMs)} ·{" "}
              {video.viewCount} {video.viewCount === 1 ? "view" : "views"}
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Button onClick={() => void copyLink()}>{copied ? "Copied" : "Copy link"}</Button>
            {/*
              Only when the owner allowed it, and it downloads from the same
              presigned URL the player is already streaming — no second grant.
            */}
            {video.allowDownload && video.playbackUrl && (
              <Button variant="outline" className="gap-2" nativeButton={false} render={
                <a href={video.playbackUrl} download={`${video.title}.mp4`} />
              }>
                <Download className="size-3.75" strokeWidth={2.25} />
                Download
              </Button>
            )}
          </div>

          {video.description && (
            <p className="max-w-[64ch] pt-1 text-[14.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
              {video.description}
            </p>
          )}
        </div>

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
