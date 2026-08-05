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
import { TranscriptPanel } from "./transcript-panel";
import { ChaptersList } from "./chapters-list";
import { MoveToFolder } from "./move-to-folder";
import { SuggestedTitle } from "./suggested-title";
import { ShareDialog } from "./share-dialog";
import { DeleteDialog } from "./delete-dialog";
import { flattenComments, useComments } from "@/lib/comments/use-comments";
import { useTranscript } from "@/lib/transcripts/use-transcript";
import { toChapters } from "@/lib/transcripts/transcript-status";
import { useViewTracking } from "@/lib/views/use-view-tracking";
import type { Folder, Video } from "@/lib/types";
import { plural } from "@/lib/format";

/**
 * The owner's page for their own video.
 *
 * Everything on it is real as of Phase 7 — the transcript and chapters were the
 * last mock left, and they now come from `GET /videos/:id/transcript`.
 *
 * View tracking is mounted here too, and it costs nothing: `POST
 * /watch/:slug/views` answers `{ viewSessionId: null }` for the owner, which
 * turns every heartbeat below into a no-op. That is better than not mounting it
 * — the decision about whose views count belongs to the API, not to whichever
 * page happens to be rendering the player.
 */
export function OwnerVideoView({
  video,
  folders,
  aiEnabled,
  transcriptQuota,
}: {
  video: Video;
  /** Flattened depth-first, for the move menu. */
  folders: Folder[];
  aiEnabled: boolean;
  /** Generations spent and the cap, resolved server-side from `GET /me`. */
  transcriptQuota: { used: number; total: number };
}) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const tracking = useViewTracking(video.slug, video.status === "ready");
  const { data: comments } = useComments(video.slug, video.status === "ready");

  /**
   * The same query the transcript panel reads, by the same key — TanStack
   * dedupes it, so the chapters tab and the scrubber's markers are one request
   * rather than three.
   */
  const { data: transcript } = useTranscript(video.id, video.status === "ready" && aiEnabled);
  const chapters = transcript?.transcript ? toChapters(transcript.transcript.chapters) : [];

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
        <div className="flex flex-wrap items-center gap-2.5">
          <MoveToFolder
            videoId={video.id}
            currentFolderId={video.folderId}
            folders={folders}
          />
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

          {video.aiTitleSuggested && (
            <SuggestedTitle
              videoId={video.id}
              suggestion={video.aiTitleSuggested}
              currentTitle={video.title}
            />
          )}

          <div className="flex flex-col gap-2.5">
            <h1 className="text-[24px] leading-tight font-extrabold tracking-tight text-wrap-pretty sm:text-[27px]">
              {video.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[12.5px] text-muted-foreground">
                {video.createdAtLabel} · {plural(video.views, "play")}
                {video.uniqueViews !== undefined && ` · ${plural(video.uniqueViews, "viewer")}`}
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

              The pills are sized like the rest of the app's controls — a `sm`
              button's height, a real gap between them, and equal air above and
              below — rather than pressed against each other and against the rule.
            */}
            <TabsList className="h-auto w-full gap-1.5 rounded-none border-b border-border bg-transparent px-3 py-3">
              {["analytics", "transcript", "chapters"].map((tab) => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="h-9 flex-1 rounded-full px-3.5 text-[13px] font-bold capitalize data-active:bg-primary-soft data-active:text-primary"
                >
                  {tab}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value="analytics" className="max-h-[560px] overflow-y-auto p-3.5">
              <AnalyticsPanel videoId={video.id} />
            </TabsContent>
            <TabsContent value="transcript" className="max-h-[560px] overflow-y-auto p-2.5">
              <TranscriptPanel
                video={video}
                aiEnabled={aiEnabled}
                quota={transcriptQuota}
                activeT={t}
                onSeek={setT}
              />
            </TabsContent>
            <TabsContent value="chapters" className="max-h-[560px] overflow-y-auto p-2.5">
              {chapters.length > 0 ? (
                <ChaptersList chapters={chapters} activeT={t} onSeek={setT} />
              ) : (
                <div className="px-4 py-10 text-center text-wrap-pretty text-[13px] text-muted-foreground">
                  Chapters arrive with the transcript — generate one on the Transcript tab.
                </div>
              )}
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
