import Link from "next/link";
import { VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { StatusPage, StatusScreen } from "@/components/status/status-screen";
import { getMe } from "@/lib/auth/dal";

/**
 * The 404 for a share link, and the only page in the app that is deliberately
 * **vague about why**.
 *
 * `notFound()` on `/v/:slug` covers three different situations and the API
 * refuses to distinguish them (§9.4): the video is private, it is restricted and
 * you hold no grant, or the slug never existed. Naming which one would turn a
 * watch URL into an oracle — a stranger could guess slugs and learn from the
 * error message which ones are real recordings somebody owns. So the copy lists
 * the possibilities and commits to none of them, which is also the honest thing
 * to show: from here, they genuinely are indistinguishable.
 *
 * Signed-in state changes one line rather than the page. Somebody who followed
 * an invite meant for a different account gets the same 404 as everybody else,
 * and the most useful thing to tell them is which account they are currently
 * using — that is the mistake this page can actually help with.
 */
export default async function WatchNotFound() {
  const me = await signedInUser();

  return (
    <StatusPage
      action={
        <Button
          variant="outline"
          size="sm"
          className="h-9.5 px-4"
          nativeButton={false}
          render={<Link href={me ? "/library" : "/"} />}
        >
          {me ? "Back to library" : "What is Noom?"}
        </Button>
      }
    >
      <StatusScreen
        icon={VideoOff}
        code="Error 404 · video"
        title="This video isn’t here."
        body={
          <>
            It was deleted by its owner, the link expired, or it was only shared with specific
            people. Ask whoever sent it to share it again.
          </>
        }
        note={
          me ? (
            <>
              You&apos;re signed in as <span className="font-semibold">{me.user.email}</span>. If an
              invite was sent to a different address, sign in with that account and open the link
              again — an invite binds to the first account that opens it.
            </>
          ) : (
            <>
              Recordings shared with specific people need you to be signed in. If you were invited,
              sign in first and then open the link you were sent.
            </>
          )
        }
        actions={
          me ? (
            <>
              <Button size="xl" nativeButton={false} render={<Link href="/library" />}>
                Go to my library
              </Button>
              {/*
                A sign-out, not a link to one. This is the page where "wrong
                account" is a live possibility, and the fix for it is to end
                this session — a link to `/login` would leave the session alive
                and land them straight back here.
              */}
              <SignOutButton variant="outline" size="xl">
                Sign in as someone else
              </SignOutButton>
            </>
          ) : (
            <>
              <Button size="xl" nativeButton={false} render={<Link href="/login" />}>
                Sign in
              </Button>
              <Button variant="outline" size="xl" nativeButton={false} render={<Link href="/" />}>
                What is Noom?
              </Button>
            </>
          )
        }
      />
    </StatusPage>
  );
}

/** A watch page that 500s because the API is asleep helps nobody; see the root 404. */
async function signedInUser() {
  try {
    return await getMe();
  } catch {
    return null;
  }
}
