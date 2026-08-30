import Link from "next/link";
import { VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusPage, StatusScreen } from "@/components/status/status-screen";
import { getMe } from "@/lib/auth/dal";

/** Private, deleted, and unknown links intentionally share one vague response. */
export default async function WatchNotFound() {
  const signedIn = await hasSession();

  return (
    <StatusPage
      action={
        <Button
          variant="outline"
          size="sm"
          className="h-9.5 px-4"
          nativeButton={false}
          render={<Link href={signedIn ? "/library" : "/"} />}
        >
          {signedIn ? "Back to library" : "What is Noom?"}
        </Button>
      }
    >
      <StatusScreen
        icon={VideoOff}
        code="Error 404 · recording"
        title="This recording isn't available."
        body="The link may be wrong, the recording may have been deleted, or its owner may have made it private."
        note="Ask the owner to set the recording to Anyone with the link, then resend it."
        actions={
          <Button
            size="xl"
            nativeButton={false}
            render={<Link href={signedIn ? "/library" : "/"} />}
          >
            {signedIn ? "Go to my library" : "Go to Noom"}
          </Button>
        }
      />
    </StatusPage>
  );
}

async function hasSession(): Promise<boolean> {
  try {
    return (await getMe()) !== null;
  } catch {
    return false;
  }
}
