import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { flattenFolders, getMyFolders, getMyVideo } from "@/lib/api/videos";
import { requireOnboardedUser } from "@/lib/auth/dal";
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
 * The owner's page for a real video. Nothing on it is mocked any more —
 * transcripts and chapters were the last two, and Phase 7 made them real.
 *
 * The player is real: `GET /videos/:id` signs a playback URL for a `ready`
 * video (and only then), which is why this page reads the video singly rather
 * than picking it out of the library list.
 *
 * `aiEnabled` comes from `/me` rather than from a client-side probe, so a
 * deployment with no provider configured renders no AI surface at all instead
 * of a button that 503s.
 */
export default async function OwnerVideoPage({
  params,
}: {
  params: Promise<{ videoId: string }>;
}) {
  const { videoId } = await params;
  const [video, me, folders] = await Promise.all([
    getMyVideo(videoId),
    requireOnboardedUser(),
    getMyFolders(),
  ]);
  if (!video) notFound();

  return (
    <OwnerVideoView
      video={video}
      folders={flattenFolders(folders.folders)}
      aiEnabled={me.aiEnabled}
      transcriptQuota={{ used: me.usage.transcriptCount, total: me.usage.maxTranscripts }}
    />
  );
}
