import type { Metadata } from "next";
import { headers } from "next/headers";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { PrimaryColorProvider } from "@/components/primary-color-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RecordingBanner } from "@/components/recorder/recording-banner";
import { QueryProvider } from "@/components/query-provider";
import { Toaster } from "@/components/ui/toast";
import { themeScript } from "@/lib/theme-script";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Noom — Record it once. Send the link.",
    template: "%s · Noom",
  },
  description:
    "Screen recordings with instant transcripts and chapters. No meeting required.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  /**
   * The nonce `proxy.ts` minted for this request.
   *
   * Next stamps its own script tags by parsing the CSP off the request; it does
   * not touch a `<script>` we wrote, so the theme script below has to be handed
   * the nonce by hand. Without it the pre-paint script is blocked and every
   * first paint is the default light theme — which is the flash the script
   * exists to prevent, restored by the header meant to make things safer.
   *
   * `headers()` makes this dynamic, which every route here already is: the proxy
   * runs on all of them, and everything behind a session cannot be prerendered
   * anyway.
   */
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        {/*
          Deliberately in `<head>` and deliberately not `next/script`: this has
          to run before the first paint, and `beforeInteractive` is still after
          it. `PrimaryColorProvider` sets the same three custom properties once
          hydrated — this only closes the gap between paint and hydration, which
          is where the flash of the default indigo lived.

          **If you are here because of "Encountered a script tag while rendering
          React component", it is a development-only warning and there is
          nothing to fix.** React logs it whenever a `<script>` is *mounted* on
          the client, which for this element happens whenever Next re-renders
          the tree in the browser rather than hydrating a server render.

          An earlier note here claimed that only ever happened alongside an
          uncaught error, so the warning was a symptom to chase. That is not
          true, and a Playwright run against `/v/<unknown-slug>` is what
          disproved it: `notFound()` is caught by a *client* boundary, so the
          fallback renders in the browser and this warning appears with no error
          of any kind beside it. The pages that merely hydrate — `/`, `/login`,
          `/library` — never log it.

          Narrowed further, by measurement, because it keeps being reported:

          - **`/v/<unknown-slug>` is the only route in the app that logs it.**
            `/nope` is a 404 too and stays silent, because no route matched and
            Next renders `app/not-found.tsx` as the page — nothing is thrown.
            `/library/f/<unknown-id>` throws `notFound()` and also stays silent,
            because its segment streams behind a `loading.tsx` and the answer is
            already a 200. The warning needs the combination this one route has:
            a thrown `notFound()` on a page that has *not* streamed, which is
            what earns a real 404 status and, with it, a client-rendered body.
          - **Deleting this script does not silence it.** Verified by removing
            it and re-running: the warning still fires, from `next-themes`,
            which renders its own `<script>` into the same tree. Both would have
            to go, and next-themes offers no way to opt out of its.

          So the choice is the warning or the 404 status, and the 404 is worth
          more than a message React strips from production builds. Do not spend
          another afternoon on it.

          Nothing is lost when it does fire. The script's whole job is to set
          the theme before the first paint, which it did during SSR; by the time
          React is mounting anything client-side, `next-themes` and
          `PrimaryColorProvider` own those properties. React strips warnings
          like this from production builds, so it never reaches a user.
        */}
        {/*
          `suppressHydrationWarning` is required, and not for the usual reason.
          A CSP nonce is *hidden by the browser*: once the document has a
          policy, the `nonce` content attribute is blanked to `""` while the
          value survives only on the `.nonce` IDL property, so a page cannot be
          made to leak its own nonce through an attribute selector. React
          hydrates by comparing attributes, so it reads `""` where it rendered
          the real value and reports a mismatch on every single page load.
          Nothing is wrong and nothing can be fixed by re-rendering — the
          browser did this on purpose. `next-themes` suppresses it on its own
          injected script for exactly the same reason; see the note below.
        */}
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
      </head>
      <body className="antialiased">
        {/*
          `nonce` is not cosmetic here. `next-themes` injects its own blocking
          inline script to set the `dark` class before first paint, and under a
          nonce-based CSP an un-nonced inline script is simply not run — so the
          app would paint light and then snap to dark on hydration, which is the
          exact flash both scripts exist to prevent.
        */}
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
          nonce={nonce}
        >
          <PrimaryColorProvider>
            <TooltipProvider delay={200}>
              {/*
                `Toaster` is a provider *and* the viewport, so it wraps rather
                than sits beside — and it is here for the same reason the
                recording banner is: a toast raised by an action on one page
                must survive the navigation that action causes. A failed
                move-to-folder that redirected first would otherwise report
                itself into a tree that had already unmounted.
              */}
              <Toaster>
                <QueryProvider>{children}</QueryProvider>
                {/*
                  The root layout is the only thing that survives every
                  client-side navigation, which is exactly what a recording
                  needs to do: started on `/library`, still running on
                  `/settings`. It renders nothing at all until a take is live.
                */}
                <RecordingBanner />
              </Toaster>
            </TooltipProvider>
          </PrimaryColorProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
