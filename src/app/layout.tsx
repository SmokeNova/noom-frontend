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
          React component", that warning is a symptom, not the bug.** React only
          says it when a `<script>` is *mounted* on the client, which for this
          element happens exactly once: when a Server Component throws, Next
          tears the tree down and re-renders it in the browser, and the root
          layout's head is mounted fresh along with everything else. Measured
          against a dev log with 38 of these: every one landed in the same
          millisecond as an `uncaughtError`, and none ever appeared without one.
          So the thing to chase is whatever threw — the warning goes with it.
        */}
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeScript }} />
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
