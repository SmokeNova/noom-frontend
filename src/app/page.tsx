import Link from "next/link";
import { ScreenShare, MessageSquare, FolderTree, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { ProductShowcase } from "@/components/marketing/product-showcase";

const FEATURES = [
  {
    icon: ScreenShare,
    title: "Screen, tab, or window",
    description:
      "Record your whole screen, a single browser tab, or one app window — with your mic and system audio, pause and resume anytime.",
  },
  {
    icon: Sparkles,
    title: "Transcripts, on your account",
    // "on your own connected account" was Puter-era copy and outlived it by a
    // release: there is no account to connect, and there never was one for
    // anybody who signed up after 2026-08-05.
    description:
      "Every recording can come back with a transcript, a suggested title, a summary and chapters — and search finds a word that was only ever spoken.",
  },
  {
    icon: MessageSquare,
    title: "Timestamped comments",
    description: "Viewers react and comment right at the moment that matters, threaded one level deep.",
  },
  {
    icon: FolderTree,
    title: "Folders that make sense",
    description: "Organize recordings into nested folders, search titles and transcripts in one box.",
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
              Screen recordings with instant transcripts and chapters. No meeting required.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button size="xl" nativeButton={false} render={<Link href="/signup" />}>
                Get started free
              </Button>
              <span className="text-[12.5px] text-muted-foreground">
                Free for 25 videos. No card.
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
        <span>© {new Date().getFullYear()} Noom. Portfolio project — not affiliated with Loom.</span>
        <Link href="/login" className="font-semibold hover:text-foreground">
          Sign in
        </Link>
      </footer>
    </div>
  );
}
