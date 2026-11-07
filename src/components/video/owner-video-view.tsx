"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Share2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSupportSession } from "@/components/auth/support-session-banner";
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
import { EditableVideoTitle } from "./editable-video-title";
import { useTranscript } from "@/lib/transcripts/use-transcript";
import { useAppDataInvalidation } from "@/lib/queries/use-app-data-invalidation";
import { useVideo } from "@/lib/queries/use-video";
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
  const supportSession = useSupportSession();
  const [t, setT] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const transcriptWasGenerating = useRef(false);
  const { video: invalidateVideo } = useAppDataInvalidation();
  const { data: currentVideo = video } = useVideo(video.id, video);
  const tracking = useViewTracking(video.slug, !supportSession && video.status === "ready");
  const { data: transcript } = useTranscript(
    video.id,
    video.status === "ready",
  );
  const chapters = transcript?.transcript
    ? toChapters(transcript.transcript.chapters)
    : [];
  const title = currentVideo.title;

  /**
   * Transcript polling already fetched the settled transcript. The video read
   * owns the derived summary and AI title, so invalidate only that resource
   * rather than re-rendering the route (which would replace the media player).
   */
  useEffect(() => {
    if (transcript?.status === "generating") {
      transcriptWasGenerating.current = true;
      return;
    }
    if (transcriptWasGenerating.current) {
      transcriptWasGenerating.current = false;
      void invalidateVideo(video.id);
    }
  }, [invalidateVideo, transcript?.status, video.id]);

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
          supportSession ? null : (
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
          )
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
              tracking={tracking}
            />

            {!supportSession && currentVideo.aiTitleSuggested && (
              <SuggestedTitle
                videoId={video.id}
                suggestion={currentVideo.aiTitleSuggested}
                currentTitle={title}
              />
            )}

            <div className="flex flex-col gap-2.5">
              {supportSession ? (
                <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
              ) : (
                <EditableVideoTitle videoId={video.id} title={title} />
              )}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[12.5px] text-muted-foreground">
                  {video.createdAtLabel} · {plural(video.views, "view")}
                  {video.uniqueViews !== undefined &&
                    ` · ${plural(video.uniqueViews, "viewer")}`}
                </span>
                <PrivacyBadge privacy={currentVideo.privacy} />
              </div>
              {currentVideo.summary && (
                <p className="max-w-[64ch] text-[14.5px] leading-[1.65] text-muted-foreground text-wrap-pretty">
                  {currentVideo.summary}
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
                    video={currentVideo}
                    aiEnabled={aiEnabled}
                    readOnly={supportSession}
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
                      {supportSession
                        ? "This recording has no chapters."
                        : "Generate a transcript to create chapters."}
                    </div>
                  ),
              },
            ]}
          />
        }
      />

      {!supportSession && (
        <>
          <ShareDialog video={currentVideo} open={shareOpen} onOpenChange={setShareOpen} />
          <DeleteDialog
            videoId={video.id}
            videoTitle={title}
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
          />
        </>
      )}
    </>
  );
}
