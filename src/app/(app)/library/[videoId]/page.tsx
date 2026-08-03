import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getMyVideo } from "@/lib/api/videos";
import { TRANSCRIPT, CHAPTERS, COMMENTS } from "@/lib/mock-data";
import { OwnerVideoView } from "@/components/video/owner-video-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ videoId: string }>;
}): Promise<Metadata> {
  const { videoId } = await params;
  const video = await getMyVideo(videoId);
  return { title: video ? video.title : "Video" };
}

/**
 * The owner's page for a real video.
 *
 * **Transcript, chapters and comments are still the shared mock payload.** They
 * belong to Phases 5 and 7 and nothing about this phase makes them real; wiring
 * the video itself while leaving them is the honest seam, and it is the same
 * placeholder content every video showed before. The player is likewise still a
 * mock — playback is Phase 3.
 */
export default async function OwnerVideoPage({
  params,
}: {
  params: Promise<{ videoId: string }>;
}) {
  const { videoId } = await params;
  const video = await getMyVideo(videoId);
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
