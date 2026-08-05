import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusPage, StatusScreen } from "@/components/status/status-screen";
import { getMe } from "@/lib/auth/dal";

/**
 * The app's 404, for a URL that matches no route **and** for any `notFound()`
 * that reaches the root — which today is every one of them outside `/v/:slug`.
 *
 * It renders inside the root layout, so the theme script, the fonts and the
 * primary-colour provider are all in place: unlike Next's built-in page, this
 * one is dark when the user's app is dark and takes the accent colour they
 * picked in Settings.
 *
 * **It is `async` so it can ask who is here.** A 404 is a dead end, and the only
 * thing that makes it not one is a way out the person can actually use — which
 * is their library if they are signed in and the marketing page if they are
 * not. Offering "Go to my library" to a stranger sends them to a sign-in screen
 * they did not ask for, which is a second dead end wearing a button.
 */
export default async function NotFound() {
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
          {me ? "Back to library" : "Back to Noom"}
        </Button>
      }
    >
      <StatusScreen
        icon={Compass}
        code="Error 404 · page"
        title="This page took a wrong turn."
        body={
          <>
            The link you followed doesn&apos;t point anywhere in Noom. It may have been mistyped,
            or the page moved.
          </>
        }
        note={
          me
            ? "Still stuck? Every recording you own is one click away in your library."
            : "If somebody sent you a recording, the link they shared will start with /v/."
        }
        actions={
          me ? (
            <>
              <Button size="xl" nativeButton={false} render={<Link href="/library" />}>
                Go to my library
              </Button>
              <Button
                variant="outline"
                size="xl"
                nativeButton={false}
                render={<Link href="/settings" />}
              >
                Open settings
              </Button>
            </>
          ) : (
            <>
              <Button size="xl" nativeButton={false} render={<Link href="/" />}>
                Go to the home page
              </Button>
              <Button
                variant="outline"
                size="xl"
                nativeButton={false}
                render={<Link href="/login" />}
              >
                Sign in
              </Button>
            </>
          )
        }
      />
    </StatusPage>
  );
}

/**
 * `getMe()` throws when the API cannot be reached, and a 404 that 500s because
 * the backend is asleep is the worst version of this page. Signed out is the
 * safe answer: its buttons work for everybody, they are just less useful for
 * somebody who does have an account.
 */
async function signedInUser() {
  try {
    return await getMe();
  } catch {
    return null;
  }
}
