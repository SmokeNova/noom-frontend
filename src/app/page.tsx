import Link from "next/link";
import { ArrowRight, BarChart3, Link2, ScreenShare, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/app-shell/theme-toggle";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { ProductShowcase } from "@/components/marketing/product-showcase";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    icon: ScreenShare,
    title: "Capture what matters",
    description:
      "Record your screen, a browser tab, or an app window. Add your microphone or available system audio, and pause when you need to.",
  },
  {
    icon: Sparkles,
    title: "Make it easy to find",
    description:
      "Create a searchable transcript, chapters, a summary, and a suggested title for any recording.",
  },
  {
    icon: Link2,
    title: "Share on your terms",
    description:
      "Keep a recording private, or let anyone with its unlisted link watch.",
  },
  {
    icon: BarChart3,
    title: "See what lands",
    description: "See views, unique viewers, completion, and audience retention.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden">
      <header className="border-b border-border/70">
        <div className="mx-auto flex h-[76px] w-full max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <Link
            href="/"
            aria-label="Noom home"
            className="flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <BrandMark size={30} />
            <BrandWordmark />
          </Link>
          <nav aria-label="Main navigation" className="flex items-center gap-1.5 sm:gap-3">
            <ThemeToggle />
            <Button variant="ghost" nativeButton={false} render={<Link href="/login" />}>
              Sign in
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/signup" />}
              className="hidden sm:inline-flex"
            >
              Get started
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative isolate overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[46%] bg-primary-soft/40 lg:block"
          />
          <div className="mx-auto grid w-full max-w-[1240px] items-center gap-12 px-5 pt-16 pb-18 sm:px-8 sm:pt-20 sm:pb-24 lg:min-h-[680px] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14 lg:px-10 lg:py-20">
            <div className="max-w-[550px]">
              <h1 className="text-[clamp(3rem,5.2vw,4.5rem)] leading-[1.055] font-extrabold tracking-[-0.035em] text-balance">
                Record it once.
                <br />
                <span className="text-primary">Send the link.</span>
              </h1>
              <p className="mt-7 max-w-[43ch] text-[17px] leading-[1.7] text-muted-foreground sm:text-[18px]">
                Screen recordings with searchable transcripts and chapters. No meeting required.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Button size="xl" nativeButton={false} render={<Link href="/signup" />}>
                  Get started free
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
                <span className="text-sm text-muted-foreground">
                  Up to 10 recordings. No credit card.
                </span>
              </div>
            </div>
            <ProductShowcase />
          </div>
        </section>

        <section className="border-t border-border bg-card/70">
          <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20 lg:px-10 lg:py-24">
            <div className="max-w-[350px]">
              <h2 className="text-[32px] leading-[1.17] font-extrabold tracking-[-0.025em] text-balance sm:text-[38px]">
                More than a recording.
              </h2>
              <p className="mt-4 text-[15px] leading-[1.7] text-muted-foreground">
                From the first take to the final view, keep the whole story in one place.
              </p>
            </div>
            <div className="grid gap-x-10 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <div key={feature.title} className="border-t border-border py-6 first:pt-5 sm:py-7">
                  <feature.icon className="size-5 text-primary" strokeWidth={2} aria-hidden="true" />
                  <h3 className="mt-4 text-[16px] font-bold tracking-tight">{feature.title}</h3>
                  <p className="mt-2 max-w-[38ch] text-[13.5px] leading-[1.65] text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-3 px-5 py-7 text-[12.5px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <span>© {new Date().getFullYear()} Noom. Independent portfolio project.</span>
          <Link href="/login" className="font-semibold underline-offset-4 hover:text-foreground hover:underline">
            Sign in
          </Link>
        </div>
      </footer>
    </div>
  );
}
