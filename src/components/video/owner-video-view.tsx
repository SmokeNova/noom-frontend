"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { PrivacyBadge } from "@/components/library/privacy-badge";
import { VideoPlayer } from "./video-player";
import { CommentsSection } from "./comments-section";
import { TranscriptList } from "./transcript-list";
import { ChaptersList } from "./chapters-list";
import { ShareDialog } from "./share-dialog";
import { DeleteDialog } from "./delete-dialog";
import type { Chapter, Comment, TranscriptLine, Video } from "@/lib/types";

export function OwnerVideoView({
  video,
  transcript,
  chapters,
  comments,
}: {
  video: Video;
  transcript: TranscriptLine[];
  chapters: Chapter[];
  comments: Comment[];
}) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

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
            t={t}
            setT={setT}
            playing={playing}
            setPlaying={setPlaying}
          />

          <div className="flex flex-col gap-2.5">
            <h1 className="text-[24px] leading-tight font-extrabold tracking-tight text-wrap-pretty sm:text-[27px]">
              {video.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[12.5px] text-muted-foreground">
                {video.createdAtLabel} · {video.views} views
              </span>
              <PrivacyBadge privacy={video.privacy} />
            </div>
            <p className="max-w-[62ch] text-[14.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
              {video.summary}
            </p>
          </div>

          <CommentsSection initialComments={comments} currentT={t} />
        </div>

        <div className="flex min-w-0 flex-1 basis-[300px] flex-col overflow-hidden rounded-[22px] border border-border bg-background">
          <Tabs defaultValue="transcript" className="flex min-h-0 flex-1 flex-col gap-0">
            <TabsList className="h-auto gap-[3px] rounded-none border-b border-border bg-transparent p-2.5">
              <TabsTrigger
                value="transcript"
                className="h-8.5 flex-1 rounded-full text-[13px] font-bold data-active:bg-primary-soft data-active:text-primary"
              >
                Transcript
              </TabsTrigger>
              <TabsTrigger
                value="chapters"
                className="h-8.5 flex-1 rounded-full text-[13px] font-bold data-active:bg-primary-soft data-active:text-primary"
              >
                Chapters
              </TabsTrigger>
            </TabsList>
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
