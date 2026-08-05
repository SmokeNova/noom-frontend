import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { PrimaryColorProvider } from "@/components/primary-color-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RecordingBanner } from "@/components/recorder/recording-banner";
import { QueryProvider } from "@/components/query-provider";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <PrimaryColorProvider>
            <TooltipProvider delay={200}>
              <QueryProvider>{children}</QueryProvider>
              {/*
                The root layout is the only thing that survives every
                client-side navigation, which is exactly what a recording needs
                to do: started on `/library`, still running on `/settings`. It
                renders nothing at all until a take is live.
              */}
              <RecordingBanner />
            </TooltipProvider>
          </PrimaryColorProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
