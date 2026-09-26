import Link from "next/link";
import type { Metadata } from "next";
import { ArrowDown, ArrowRight, BarChart3, Link2, ScreenShare, Search } from "lucide-react";
import { ThemeToggle } from "@/components/app-shell/theme-toggle";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { ProductShowcase } from "@/components/marketing/product-showcase";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  twitter: { card: "summary_large_image", images: ["/noom-hero.png"] },
};

const WORKFLOW = [
  {
    icon: ScreenShare,
    title: "Capture the right screen",
    description:
      "Record a screen, browser tab, or app window. Add your microphone or available system audio, and pause when you need to.",
  },
  {
    icon: Search,
    title: "Find the moment",
    description:
      "Add a searchable transcript, chapters, a summary, and a suggested title when AI is available.",
  },
  {
    icon: Link2,
    title: "Choose who can watch",
    description:
      "Keep the recording private, or share an unlisted link with anyone who needs it.",
  },
  {
    icon: BarChart3,
    title: "See what was watched",
    description:
      "Check views, unique viewers, completion, and audience retention after sharing.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border">
        <div className="flex h-16 w-full items-center justify-between gap-4 px-3 sm:px-5">
          <Link
            href="/"
            aria-label="Noom home"
            className="flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <BrandMark size={30} />
            <BrandWordmark />
          </Link>
          <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              nativeButton={false}
              render={<Link href="#how-it-works" />}
              className="hidden sm:inline-flex"
            >
              How it works
            </Button>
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
        <section className="relative isolate overflow-hidden px-3 py-14 sm:px-5 sm:py-18 lg:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 top-10 size-56 rounded-full blur-2xl"
            style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--brand-primary) 20%, transparent), transparent 70%)" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 top-0 size-56 rounded-full blur-2xl"
            style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--brand-primary) 20%, transparent), transparent 70%)" }}
          />
          <div className="relative grid items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 xl:gap-16">
            <div className="max-w-[570px]">
              <h1 className="text-[39px] leading-[1.11] font-extrabold tracking-[-0.03em] text-balance sm:text-[46px] xl:text-[52px]">
                Record it once.
                <br />
                <span className="text-primary">Keep the context.</span>
              </h1>
              <p className="mt-6 max-w-[47ch] text-[16px] leading-[1.7] text-muted-foreground sm:text-[17px]">
                Screen recordings people can watch, search, and revisit on their own time. No meeting required.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button size="lg" nativeButton={false} render={<Link href="/signup" />}>
                  Get started free
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  nativeButton={false}
                  render={<Link href="#how-it-works" />}
                  className="gap-1.5 px-1 text-muted-foreground hover:text-foreground"
                >
                  How it works
                  <ArrowDown className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
              <p className="mt-5 text-[12.5px] text-muted-foreground">
                Up to 10 recordings, five minutes each. No credit card.
              </p>
            </div>
            <ProductShowcase />
          </div>
        </section>

        <section id="how-it-works" className="border-t border-border bg-card/60 px-3 py-16 sm:px-5 sm:py-20">
          <div className="mb-10 flex flex-col gap-3 sm:mb-12 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
            <h2 className="max-w-[650px] text-[31px] leading-[1.2] font-extrabold tracking-[-0.025em] text-balance sm:text-[38px]">
              From the first take to the final view.
            </h2>
            <p className="max-w-[42ch] text-[14.5px] leading-[1.65] text-muted-foreground sm:text-right">
              The useful details stay with the recording, so your explanation is easy to find and share.
            </p>
          </div>
          <div className="border-b border-border">
            {WORKFLOW.map((item, index) => (
              <div
                key={item.title}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 border-t border-border py-6 sm:grid-cols-[3rem_minmax(0,0.8fr)_minmax(0,1.2fr)_1.5rem] sm:items-start sm:gap-x-6 sm:py-7"
              >
                <span className="pt-1 text-[12px] font-bold tabular-nums text-primary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-[19px] leading-snug font-bold tracking-tight sm:text-[21px]">
                  {item.title}
                </h3>
                <p className="col-start-2 mt-2 max-w-[60ch] text-[14px] leading-[1.65] text-muted-foreground sm:col-auto sm:mt-0 sm:text-[15px]">
                  {item.description}
                </p>
                <item.icon className="hidden size-5 text-primary sm:block" strokeWidth={2} aria-hidden="true" />
              </div>
            ))}
          </div>
        </section>

        <section className="px-3 py-12 sm:px-5">
          <div className="flex flex-col gap-6 rounded-2xl bg-primary-soft px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-9">
            <div>
              <h2 className="text-[23px] font-extrabold tracking-tight sm:text-[26px]">
                Your next explanation can be a recording.
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Capture it once, then let people watch when it works for them.
              </p>
            </div>
            <Button size="lg" nativeButton={false} render={<Link href="/signup" />}>
              Get started free
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="flex w-full flex-col gap-3 px-3 py-7 text-[12.5px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <span>© {new Date().getFullYear()} Noom. Independent portfolio project.</span>
          <Button size="xs" variant="link" nativeButton={false} render={<Link href="/login" />}>
            Sign in
          </Button>
        </div>
      </footer>
    </div>
  );
}
