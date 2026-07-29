import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getVideoById, TRANSCRIPT, CHAPTERS, COMMENTS } from "@/lib/mock-data";
import { OwnerVideoView } from "@/components/video/owner-video-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ videoId: string }>;
}): Promise<Metadata> {
  const { videoId } = await params;
  const video = getVideoById(videoId);
  return { title: video ? video.title : "Video" };
}

export default async function OwnerVideoPage({
  params,
}: {
  params: Promise<{ videoId: string }>;
}) {
  const { videoId } = await params;
  const video = getVideoById(videoId);
  if (!video) notFound();

  return (
    <OwnerVideoView
      video={video}
      transcript={TRANSCRIPT}
      chapters={CHAPTERS}
      comments={COMMENTS}
    />
  );
}
