import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getWatchVideo } from "@/lib/api/watch";
import { getMe } from "@/lib/auth/dal";
import { PublicVideoView } from "@/components/video/public-video-view";
import { SupportSessionBanner } from "@/components/auth/support-session-banner";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getWatchVideo(slug);
  return {
    title: result.state === "ok" ? result.video.title : "Recording",
    robots: { index: false, follow: false },
  };
}

/** Public only when the owner selected “Anyone with the link.” */
export default async function PublicVideoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getWatchVideo(slug);
  if (result.state === "not_found") notFound();

  const me = await getMe();
  return (
    <>
      {me?.supportSession && (
        <SupportSessionBanner
          name={me.profile.displayName ?? me.user.name}
          session={me.supportSession}
        />
      )}
      <PublicVideoView
        video={result.video}
        signedIn={me !== null}
        supportSession={Boolean(me?.supportSession)}
      />
    </>
  );
}
