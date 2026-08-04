"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { PrivacyBadge } from "@/components/library/privacy-badge";
import { VideoPlayer } from "./video-player";
import { AnalyticsPanel } from "./analytics-panel";
import { CommentsPanel } from "./comments-panel";
import { TranscriptList } from "./transcript-list";
import { ChaptersList } from "./chapters-list";
import { ShareDialog } from "./share-dialog";
import { DeleteDialog } from "./delete-dialog";
import { flattenComments, useComments } from "@/lib/comments/use-comments";
import { useViewTracking } from "@/lib/views/use-view-tracking";
import type { Chapter, TranscriptLine, Video } from "@/lib/types";

/**
 * The owner's page for their own video.
 *
 * Comments, sharing and analytics are real as of Phase 5; the transcript and
 * chapters panel is still the shared mock payload, and stays that way until
 * Phase 7 generates one.
 *
 * View tracking is mounted here too, and it costs nothing: `POST
 * /watch/:slug/views` answers `{ viewSessionId: null }` for the owner, which
 * turns every heartbeat below into a no-op. That is better than not mounting it
 * — the decision about whose views count belongs to the API, not to whichever
 * page happens to be rendering the player.
 */
export function OwnerVideoView({
  video,
  transcript,
  chapters,
}: {
  video: Video;
  transcript: TranscriptLine[];
  chapters: Chapter[];
}) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const tracking = useViewTracking(video.slug, video.status === "ready");
  const { data: comments } = useComments(video.slug, video.status === "ready");

  const markers = (comments ? flattenComments(comments) : [])
    .filter((comment) => comment.timestampMs !== null)
    .map((comment) => ({ id: comment.id, t: comment.timestampMs! / 1000 }));

  return (
    <div className="flex flex-col gap-4.5 px-5 py-5.5 sm:px-6.5 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Button variant="outline" nativeButton={false} render={<Link href="/library" />}>
          <ArrowLeft className="size-4" strokeWidth={2.25} />
          Library
        </Button>
        <div className="flex items-center gap-2.5">
          <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
            Delete
          </Button>
          <Separator orientation="vertical" className="h-5.5" />
          <Button variant="outline" nativeButton={false} render={<Link href={`/v/${video.slug}`} />}>
            Preview as viewer
          </Button>
          <Button onClick={() => setShareOpen(true)}>Share</Button>
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-5.5">
        <div className="flex min-w-0 flex-1 basis-[440px] flex-col gap-4">
          <VideoPlayer
            src={video.playbackUrl ?? null}
            poster={video.thumbnailUrl ?? null}
            status={video.status ?? "ready"}
            code={video.code}
            durationSeconds={video.durationSeconds}
            chapters={chapters}
            commentMarkers={markers}
            t={t}
            setT={setT}
            playing={playing}
            setPlaying={setPlaying}
            tracking={tracking}
          />

          <div className="flex flex-col gap-2.5">
            <h1 className="text-[24px] leading-tight font-extrabold tracking-tight text-wrap-pretty sm:text-[27px]">
              {video.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[12.5px] text-muted-foreground">
                {video.createdAtLabel} · {video.views} {video.views === 1 ? "play" : "plays"}
                {video.uniqueViews !== undefined && ` · ${video.uniqueViews} viewers`}
              </span>
              <PrivacyBadge privacy={video.privacy} />
              {video.hasPassword && (
                <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                  Password
                </span>
              )}
              {video.expiresAt && (
                <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                  Expires {new Date(video.expiresAt).toLocaleDateString()}
                </span>
              )}
            </div>
            {video.summary && (
              <p className="max-w-[62ch] text-[14.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
                {video.summary}
              </p>
            )}
          </div>

          {video.status === "ready" && (
            <CommentsPanel
              slug={video.slug}
              canComment={video.allowComments ?? true}
              allowComments={video.allowComments ?? true}
              signedIn
              currentT={t}
              onSeek={setT}
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 basis-[300px] flex-col overflow-hidden rounded-[22px] border border-border bg-background">
          <Tabs defaultValue="analytics" className="flex min-h-0 flex-1 flex-col gap-0">
            {/*
              `w-full` overrides the list's `w-fit` default. Without it the rule
              underneath is only as wide as the three pills, so it stops short of
              the panel's right edge instead of dividing the card. The horizontal
              padding matches the panels below it, so the first pill lines up with
              the content it switches to.
            */}
            <TabsList className="h-auto w-full gap-[3px] rounded-none border-b border-border bg-transparent px-3.5 py-2.5">
              {["analytics", "transcript", "chapters"].map((tab) => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="h-8.5 flex-1 rounded-full text-[13px] font-bold capitalize data-active:bg-primary-soft data-active:text-primary"
                >
                  {tab}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value="analytics" className="max-h-[560px] overflow-y-auto p-3.5">
              <AnalyticsPanel videoId={video.id} />
            </TabsContent>
            <TabsContent value="transcript" className="max-h-[560px] overflow-y-auto p-2.5">
              <TranscriptList lines={transcript} activeT={t} onSeek={setT} />
            </TabsContent>
            <TabsContent value="chapters" className="max-h-[560px] overflow-y-auto p-2.5">
              <ChaptersList chapters={chapters} activeT={t} onSeek={setT} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <ShareDialog video={video} open={shareOpen} onOpenChange={setShareOpen} />
      <DeleteDialog
        videoId={video.id}
        videoTitle={video.title}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </div>
  );
}
