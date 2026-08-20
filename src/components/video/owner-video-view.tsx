"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Share2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PrivacyBadge } from "@/components/library/privacy-badge";
import { VideoPlayer } from "./video-player";
import { AnalyticsPanel } from "./analytics-panel";
import { TranscriptPanel } from "./transcript-panel";
import { ChaptersList } from "./chapters-list";
import { SuggestedTitle } from "./suggested-title";
import { ShareDialog } from "./share-dialog";
import { DeleteDialog } from "./delete-dialog";
import { useTranscript } from "@/lib/transcripts/use-transcript";
import { toChapters } from "@/lib/transcripts/transcript-status";
import { useViewTracking } from "@/lib/views/use-view-tracking";
import type { Video } from "@/lib/types";
import { plural } from "@/lib/format";

export function OwnerVideoView({
  video,
  aiEnabled,
  transcriptQuota,
}: {
  video: Video;
  aiEnabled: boolean;
  transcriptQuota: { used: number; total: number };
}) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const tracking = useViewTracking(video.slug, video.status === "ready");
  const { data: transcript } = useTranscript(
    video.id,
    video.status === "ready",
  );
  const chapters = transcript?.transcript
    ? toChapters(transcript.transcript.chapters)
    : [];

  return (
    <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-5 px-5 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-center justify-end gap-2.5">
        <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
          <Trash2 className="size-4" strokeWidth={2.25} />
          Delete
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={`/v/${video.slug}`} />}
        >
          <ExternalLink className="size-4" strokeWidth={2.25} />
          Viewer preview
        </Button>
        <Button onClick={() => setShareOpen(true)}>
          <Share2 className="size-4" strokeWidth={2.25} />
          Share
        </Button>
      </div>

      <div className="flex flex-wrap items-start gap-5.5">
        <div className="flex min-w-0 flex-1 basis-[560px] flex-col gap-4">
          <VideoPlayer
            src={video.playbackUrl ?? null}
            poster={video.thumbnailUrl ?? null}
            status={video.status ?? "ready"}
            code={video.code}
            durationSeconds={video.durationSeconds}
            chapters={chapters}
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
            <h1 className="text-[24px] leading-tight font-extrabold tracking-tight text-wrap-pretty sm:text-[29px]">
              {video.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[12.5px] text-muted-foreground">
                {video.createdAtLabel} · {plural(video.views, "play")}
                {video.uniqueViews !== undefined &&
                  ` · ${plural(video.uniqueViews, "viewer")}`}
              </span>
              <PrivacyBadge privacy={video.privacy} />
            </div>
            {video.summary && (
              <p className="max-w-[64ch] text-[14.5px] leading-[1.65] text-muted-foreground text-wrap-pretty">
                {video.summary}
              </p>
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 basis-[330px] flex-col overflow-hidden rounded-[22px] border border-border bg-background">
          <Tabs
            defaultValue="analytics"
            className="flex min-h-0 flex-1 flex-col gap-0"
          >
            <TabsList className="h-auto w-full gap-1.5 rounded-none border-b border-border bg-transparent px-3 py-3">
              {(["analytics", "transcript", "chapters"] as const).map((tab) => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="h-9 flex-1 rounded-full px-3.5 text-[13px] font-bold capitalize data-active:bg-primary-soft data-active:text-primary"
                >
                  {tab}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent
              value="analytics"
              className="max-h-[600px] overflow-y-auto p-3.5"
            >
              <AnalyticsPanel videoId={video.id} />
            </TabsContent>
            <TabsContent
              value="transcript"
              className="max-h-[600px] overflow-y-auto p-2.5"
            >
              <TranscriptPanel
                video={video}
                aiEnabled={aiEnabled}
                quota={transcriptQuota}
                activeT={t}
                onSeek={setT}
              />
            </TabsContent>
            <TabsContent
              value="chapters"
              className="max-h-[600px] overflow-y-auto p-2.5"
            >
              {chapters.length > 0 ? (
                <ChaptersList chapters={chapters} activeT={t} onSeek={setT} />
              ) : (
                <div className="px-4 py-10 text-center text-[13px] text-muted-foreground text-wrap-pretty">
                  Chapters arrive with the transcript. Generate one on the
                  Transcript tab.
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
