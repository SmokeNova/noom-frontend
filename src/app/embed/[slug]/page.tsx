import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getWatchVideo } from "@/lib/api/watch";
import { EmbedPlayer } from "@/components/video/embed-player";

export const metadata: Metadata = {
  title: "Noom",
  robots: { index: false, follow: false },
};

/**
 * The iframe player (§9.2).
 *
 * Deliberately the thinnest page in the app: a player, and a link back to the
 * full watch page. No comments, no header, no chrome — an embed is somebody
 * else's layout and this is a rectangle inside it.
 *
 * **Access is not special-cased here**, and that is the design. The same
 * `VideoAccessGuard` runs, and because a cross-site iframe carries no
 * `SameSite=Lax` cookies, this render arrives at the API with no session and no
 * password cookie. A private video is a 404, a restricted one is a 404, a
 * password-protected one asks for a password nobody can usefully type in an
 * iframe — so what actually plays here is an unprotected `link` video, which is
 * exactly the set §14.3 allows to be embedded. Every other refusal collapses to
 * `notFound()`, because an iframe is the last place to render a gate.
 */
export default async function EmbedPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getWatchVideo(slug);

  if (result.state !== "ok") notFound();

  return <EmbedPlayer video={result.video} />;
}
