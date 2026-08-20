import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getWatchVideo } from "@/lib/api/watch";
import { EmbedPlayer } from "@/components/video/embed-player";

export const metadata: Metadata = {
  title: "Noom",
  robots: { index: false, follow: false },
};

/** Minimal iframe surface. Link videos play; private videos return 404. */
export default async function EmbedPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getWatchVideo(slug);
  if (result.state !== "ok") notFound();
  return <EmbedPlayer video={result.video} />;
}
