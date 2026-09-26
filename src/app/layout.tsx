import type { Metadata } from "next";
import { headers } from "next/headers";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { QueryProvider } from "@/components/query-provider";
import { MaintenanceWatcher } from "@/components/maintenance-watcher";
import { RecordingBanner } from "@/components/recorder/recording-banner";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";
import { siteUrl } from "@/lib/site-url";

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
  metadataBase: siteUrl(),
  title: {
    default: "Noom — Record it once. Send the link.",
    template: "%s · Noom",
  },
  description: "Screen recordings with searchable transcripts and chapters. No meeting required.",
  openGraph: {
    title: "Noom — Record it once. Send the link.",
    description: "Screen recordings with searchable transcripts and chapters. No meeting required.",
    images: ["/noom-hero.png"],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  /**
   * The request proxy mints this nonce. `next-themes` injects a blocking inline
   * script to set the `dark` class before first paint; without the nonce the CSP
   * blocks it and a saved dark preference flashes light until hydration.
   */
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html
      lang="en"
      // `next-themes` changes the class before hydration, so the server and
      // browser attributes intentionally differ when the saved theme is dark.
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
          nonce={nonce}
        >
          <TooltipProvider delay={200}>
            <Toaster>
              <QueryProvider>{children}</QueryProvider>
              <RecordingBanner />
              <MaintenanceWatcher />
            </Toaster>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
