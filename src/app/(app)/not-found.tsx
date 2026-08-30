import Link from "next/link";
import { Compass } from "lucide-react";
import { StatusScreen } from "@/components/status/status-screen";
import { Button } from "@/components/ui/button";

/** A 404 rendered inside the authenticated app shell, which already owns the header. */
export default function AppNotFound() {
  return (
    <StatusScreen
      icon={Compass}
      code="Error 404 · page"
      title="This page took a wrong turn."
      body={
        <>
          The link you followed doesn&apos;t point anywhere in Noom. It may have been
          mistyped, or the page moved.
        </>
      }
      note="Still stuck? Every recording you own is one click away in your library."
      actions={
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
      }
    />
  );
}
