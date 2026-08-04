import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { apiFetch } from "@/lib/api/server";
import { getWatchVideo } from "@/lib/api/watch";
import { getMe } from "@/lib/auth/dal";
import { PublicVideoView } from "@/components/video/public-video-view";
import { ExpiredGate, PasswordGate, SignInGate } from "@/components/video/watch-gate";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getWatchVideo(slug);

  return {
    title: result.state === "ok" ? result.video.title : "Video",
    /**
     * `noindex` on every watch page, whatever its visibility. A `link` video is
     * *unlisted*, not public — the whole model is that the URL is the
     * credential, and a search result would hand it to people the owner never
     * sent it to (§9.1).
     */
    robots: { index: false, follow: false },
  };
}

/**
 * The public watch page. Server-rendered, because who may see this is a question
 * only the API can answer and the answer decides which of five screens renders.
 *
 * A missing video is `notFound()`, and that covers three different situations —
 * no such slug, a private video, a restricted one with no grant. The API
 * deliberately does not distinguish them, so neither can this: anything more
 * specific would confirm to a stranger that a slug they guessed is real.
 */
export default async function PublicVideoPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ invite?: string }>;
}) {
  const [{ slug }, { invite }] = await Promise.all([params, searchParams]);

  /**
   * The invite is redeemed **before** access is resolved, and that ordering is
   * the whole feature.
   *
   * Claiming it from the client — on a page that had already rendered — could
   * never have worked for the case it exists for: the first visit is precisely
   * the visit where the viewer holds no grant, so the page 404s and the
   * component that would have claimed the token never mounts. Doing it here, in
   * the render that is about to ask "may this person watch", is what makes an
   * invite link work the first time somebody opens it.
   *
   * The redirect afterwards is not cosmetic either: it takes a live credential
   * out of the address bar before it reaches a screenshot, a bookmark or the
   * next "here's the link" someone pastes.
   */
  if (invite) {
    const me = await getMe();
    if (me) {
      await claimInvite(slug, invite);
      redirect(`/v/${slug}`);
    }
  }

  const result = await getWatchVideo(slug);

  if (result.state === "not_found") notFound();
  if (result.state === "expired") return <ExpiredGate />;
  if (result.state === "password_required") return <PasswordGate slug={slug} />;
  if (result.state === "auth_required") {
    // Signed out, with a token in hand: sign-in has to carry it through, or
    // they arrive back here with the one thing that would let them in gone.
    return <SignInGate slug={slug} inviteToken={invite ?? null} />;
  }

  // Only used to decide between "sign in to comment" and "you have view-only
  // access" — the API has already decided everything that matters.
  const me = await getMe();

  return <PublicVideoView video={result.video} signedIn={me !== null} />;
}

/**
 * Best-effort. Every failure here — an unknown token, one already claimed by
 * another account, a video that is not there — resolves to "carry on and let
 * the access check answer", because each of them is already a screen this page
 * knows how to render.
 */
async function claimInvite(slug: string, token: string): Promise<void> {
  await apiFetch(`/watch/${encodeURIComponent(slug)}/invite`, {
    method: "POST",
    body: JSON.stringify({ token }),
  }).catch(() => undefined);
}
