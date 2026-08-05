import type { LucideIcon } from "lucide-react";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { cn } from "@/lib/utils";

/**
 * The layout every dead end in the app shares: 404s, the error boundaries, and
 * the watch page's refusals.
 *
 * One component rather than five near-identical pages, because these screens are
 * seen rarely and *therefore* drift — nobody notices that the 404 has a
 * different heading size from the error page until both are open in the same
 * week. It follows the prototype's not-found screen: a framed illustration, a
 * mono code pill, a heading, one paragraph, two actions and a footnote.
 *
 * **Nothing here is hard-coded to a colour.** `tone` picks between the primary
 * token — which the Settings page lets the user change, so these pages change
 * with it — and the destructive one, and both have a `-soft` companion that is
 * already defined for light and dark. An illustration built from CSS rather than
 * an image is what makes that possible: a PNG would be one theme's, one accent
 * colour's, and another request on a page that exists because a request failed.
 */
export function StatusScreen({
  icon: Icon,
  code,
  title,
  body,
  note,
  path,
  tone = "primary",
  actions,
}: {
  icon: LucideIcon;
  /** The mono pill above the heading — `Error 404 · page`. */
  code: string;
  title: string;
  body: React.ReactNode;
  /** The smaller line under the buttons. Where to go if this did not help. */
  note?: React.ReactNode;
  /** Rendered inside the frame, in mono. The URL that did not work. */
  path?: string;
  tone?: "primary" | "danger";
  actions: React.ReactNode;
}) {
  const danger = tone === "danger";

  return (
    <div className="flex min-h-full flex-1 items-center justify-center px-6 py-12 sm:py-16">
      <div className="flex w-full max-w-[560px] flex-col items-center gap-6 text-center">
        {/*
          A player that has run off the end of its own timeline: the frame is
          16:9, the scan texture is the same one the library's missing-thumbnail
          tile uses, and the track along the bottom has its playhead past the
          last frame. Thematic rather than decorative — this is a video app, and
          the thing that is missing is a recording.
        */}
        <div className="bg-scan relative flex aspect-[16/8] w-full items-center justify-center overflow-hidden rounded-[26px] border border-border bg-card">
          <div
            className={cn(
              "flex size-19 items-center justify-center rounded-full",
              danger ? "bg-destructive-soft text-destructive" : "bg-primary-soft text-primary"
            )}
          >
            <Icon className="size-7.5" strokeWidth={2} aria-hidden />
          </div>

          {path && (
            <span className="absolute bottom-9 max-w-[85%] truncate font-mono text-[11px] tracking-[0.12em] text-muted-foreground">
              {path}
            </span>
          )}

          {/* The timeline. The playhead sits at the very end, where there is
              nothing left to play. */}
          <div className="absolute inset-x-6 bottom-4.5 flex items-center gap-2">
            <div className="h-[3px] flex-1 rounded-full bg-border" />
            <span
              className={cn(
                "size-2.5 flex-none rounded-full",
                danger ? "bg-destructive" : "bg-primary"
              )}
            />
          </div>
        </div>

        <div className="flex flex-col items-center gap-3">
          <span
            className={cn(
              "rounded-full px-3.5 py-1.75 font-mono text-[11px] font-bold tracking-[0.12em] uppercase",
              danger ? "bg-destructive-soft text-destructive" : "bg-primary-soft text-primary"
            )}
          >
            {code}
          </span>
          <h1 className="text-[30px] leading-[1.08] font-extrabold tracking-[-0.04em] text-wrap-pretty sm:text-[38px]">
            {title}
          </h1>
          <p className="max-w-[46ch] text-[15px] leading-[1.6] text-muted-foreground text-wrap-pretty">
            {body}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5">{actions}</div>

        {note && (
          <span className="max-w-[48ch] text-[12.5px] leading-[1.6] text-muted-foreground text-wrap-pretty">
            {note}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * A whole page for a status screen that is **not** inside the app shell — the
 * root 404, the global error, a watch link that went nowhere.
 *
 * The bar at the top is not decoration. Without it these pages are a paragraph
 * floating on an empty background with nothing saying which product this is and
 * no way out, which is how a mistyped URL comes across as a broken site rather
 * than a wrong address.
 *
 * `action` is a slot rather than a fixed button because the right way out
 * differs: a signed-in user wants their library, a stranger who followed a dead
 * share link wants the marketing page, and neither should be sent to the other.
 */
export function StatusPage({
  action,
  children,
}: {
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="flex min-h-16 flex-none flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-5 py-3">
        <div className="flex items-center gap-2.5">
          <BrandMark size={26} />
          <BrandWordmark className="text-[16.5px]" />
        </div>
        {action}
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
