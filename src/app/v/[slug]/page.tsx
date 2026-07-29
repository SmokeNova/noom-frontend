import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getVideoBySlug, TRANSCRIPT, CHAPTERS } from "@/lib/mock-data";
import { PublicVideoView } from "@/components/video/public-video-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const video = getVideoBySlug(slug);
  return { title: video ? video.title : "Video" };
}

export default async function PublicVideoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const video = getVideoBySlug(slug);
  if (!video) notFound();

  return <PublicVideoView video={video} transcript={TRANSCRIPT} chapters={CHAPTERS} />;
}
