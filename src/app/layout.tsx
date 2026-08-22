import type { Metadata } from "next";
import { headers } from "next/headers";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { PrimaryColorProvider } from "@/components/primary-color-provider";
import { QueryProvider } from "@/components/query-provider";
import { RecordingBanner } from "@/components/recorder/recording-banner";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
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
  description: "Screen recordings with instant transcripts and chapters. No meeting required.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // The request proxy mints this nonce. Both pre-paint theme scripts need it to
  // run under the app's CSP rather than flashing the wrong theme on first paint.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
      </head>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
          nonce={nonce}
        >
          <PrimaryColorProvider>
            <TooltipProvider delay={200}>
              <Toaster>
                <QueryProvider>{children}</QueryProvider>
                <RecordingBanner />
              </Toaster>
            </TooltipProvider>
          </PrimaryColorProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
