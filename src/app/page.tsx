import Link from "next/link";
import { BarChart3, Link2, ScreenShare, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { ProductShowcase } from "@/components/marketing/product-showcase";

const FEATURES = [
  {
    icon: ScreenShare,
    title: "Screen, tab, or window",
    description:
      "Record your screen, a browser tab, or an app window. Add your microphone or available system audio, and pause whenever you need to.",
  },
  {
    icon: Sparkles,
    title: "Find what was said",
    // "on your own connected account" was Puter-era copy and outlived it by a
    // release: there is no account to connect, and there never was one for
    // anybody who signed up after 2026-08-05.
    description:
      "Create a searchable transcript, chapters, a summary, and a suggested title for any recording.",
  },
  {
    icon: Link2,
    title: "Share with one link",
    description: "Keep a recording private, or let anyone with its unlisted link watch.",
  },
  {
    icon: BarChart3,
    title: "See how people watch",
    description: "See views, unique viewers, completion, and audience retention.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark size={30} />
          <BrandWordmark />
        </Link>
        <div className="flex items-center gap-2.5">
          <Button variant="ghost" nativeButton={false} render={<Link href="/login" />}>
            Sign in
          </Button>
          <Button nativeButton={false} render={<Link href="/signup" />}>
            Get started
          </Button>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        <section className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-12 px-6 py-12 sm:px-10 lg:grid-cols-2 lg:py-16">
          <div className="flex flex-col gap-7">
            <h1 className="text-[44px] leading-[1.04] font-extrabold tracking-tight text-wrap-pretty sm:text-[56px]">
              Record it once.
              <br />
              Send the link.
            </h1>
            <p className="max-w-[40ch] text-[17px] leading-[1.6] text-muted-foreground">
              Screen recordings with searchable transcripts and chapters. No meeting required.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button size="xl" nativeButton={false} render={<Link href="/signup" />}>
                Get started free
              </Button>
              <span className="text-[12.5px] text-muted-foreground">
                Up to 10 recordings. No credit card.
              </span>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <ProductShowcase />
          </div>
        </section>

        <section className="border-t border-border bg-muted/40">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-6 py-14 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="flex flex-col gap-3.5">
                <div className="flex size-10 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <feature.icon className="size-4.5" strokeWidth={2.25} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-[15px] font-bold tracking-tight">{feature.title}</span>
                  <span className="text-[13.5px] leading-[1.55] text-muted-foreground">
                    {feature.description}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="flex items-center justify-between border-t border-border px-6 py-6 text-[12.5px] text-muted-foreground sm:px-10">
        <span>© {new Date().getFullYear()} Noom. Independent portfolio project.</span>
        <Link href="/login" className="font-semibold hover:text-foreground">
          Sign in
        </Link>
      </footer>
    </div>
  );
}
