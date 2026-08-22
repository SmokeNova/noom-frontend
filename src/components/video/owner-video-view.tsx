"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Share2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrivacyBadge } from "@/components/library/privacy-badge";
import { VideoPlayer } from "./video-player";
import { AnalyticsPanel } from "./analytics-panel";
import { TranscriptPanel } from "./transcript-panel";
import { ChaptersList } from "./chapters-list";
import { SuggestedTitle } from "./suggested-title";
import { ShareDialog } from "./share-dialog";
import { DeleteDialog } from "./delete-dialog";
import { VideoDetailLayout, VideoDetailTabs } from "./video-detail-layout";
import { VideoDownloadButton } from "./video-download-button";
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
    <>
      <VideoDetailLayout
        leadingAction={
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/library" />}
          >
            <ArrowLeft className="size-4" strokeWidth={2.25} />
            Back to Library
          </Button>
        }
        actions={
          <>
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="size-4" strokeWidth={2.25} />
              Delete
            </Button>
            {video.playbackUrl && (
              <VideoDownloadButton slug={video.slug} variant="outline" />
            )}
            <Button onClick={() => setShareOpen(true)}>
              <Share2 className="size-4" strokeWidth={2.25} />
              Share
            </Button>
          </>
        }
        primary={
          <>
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
          </>
        }
        sidebar={
          <VideoDetailTabs
            defaultValue="analytics"
            tabs={[
              {
                value: "analytics",
                label: "Analytics",
                content: <AnalyticsPanel videoId={video.id} />,
                contentClassName: "p-3.5",
              },
              {
                value: "transcript",
                label: "Transcript",
                content: (
                  <TranscriptPanel
                    video={video}
                    aiEnabled={aiEnabled}
                    quota={transcriptQuota}
                    activeT={t}
                    onSeek={setT}
                  />
                ),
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
                    <div className="px-4 py-10 text-center text-[13px] text-muted-foreground text-wrap-pretty">
                      Chapters arrive with the transcript. Generate one on the
                      Transcript tab.
                    </div>
                  ),
              },
            ]}
          />
        }
      />

      <ShareDialog video={video} open={shareOpen} onOpenChange={setShareOpen} />
      <DeleteDialog
        videoId={video.id}
        videoTitle={video.title}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
}
