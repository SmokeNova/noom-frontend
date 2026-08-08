import { cn } from "@/lib/utils";

/**
 * The app's one indeterminate loader.
 *
 * Before this there were four: `Loader2` from lucide spinning at Tailwind's
 * `animate-spin` in the transcript panel, the share sheet, the account card and
 * the toaster — four different sizes, three different colours, and none of them
 * following the primary colour the Settings page lets a user choose. A spinner
 * is the most-seen component in an app that waits on a sleeping free instance,
 * so it is worth it being *the product's*.
 *
 * **A ring rather than a glyph, and that is what makes it Noom's.** The brand
 * mark is a soft square with a dot in it; the record button is a dot; the
 * recording banner is a dot. This is the same dot, held inside a track that
 * turns — so the thing that spins is drawn from the same two shapes the rest of
 * the app is, and it inherits `--primary`, so it changes colour with everything
 * else rather than staying indigo when a user picks green.
 *
 * `animate-noom-spin` rather than `animate-spin`: 0.9s linear, the app's own
 * keyframes, so every rotation on screen turns at one rate.
 */

const SIZES = {
  sm: { box: "size-4", ring: "border-[2px]", dot: "size-1" },
  md: { box: "size-6", ring: "border-[2.5px]", dot: "size-1.5" },
  lg: { box: "size-9", ring: "border-[3px]", dot: "size-2" },
  xl: { box: "size-14", ring: "border-[4px]", dot: "size-3" },
} as const;

export type SpinnerSize = keyof typeof SIZES;

export function Spinner({
  size = "md",
  className,
  /**
   * What is being waited for. Rendered for screen readers only — a spinner with
   * visible text under it is `LoadingScreen`, below, and the two should not both
   * be announcing.
   */
  label = "Loading",
}: {
  size?: SpinnerSize;
  className?: string;
  label?: string;
}) {
  const s = SIZES[size];

  return (
    <span
      role="status"
      aria-live="polite"
      className={cn("relative inline-flex flex-none items-center justify-center", s.box, className)}
    >
      {/*
        `border-primary/20` all round with one edge at full strength is the whole
        trick: an arc with no SVG, no mask and no second element, which means it
        costs one div and cannot go out of sync with the theme. The soft edge is
        the *track* — without it the ring reads as a comet rather than as
        something turning.
      */}
      <span
        className={cn(
          "absolute inset-0 animate-noom-spin rounded-full border-primary/20 border-t-primary",
          s.ring,
        )}
      />
      <span className={cn("animate-noom-pulse rounded-full bg-primary", s.dot)} />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/**
 * A centred loader with a line of copy, for a whole region that has nothing to
 * show yet — a Suspense fallback, or a panel waiting on its first fetch.
 *
 * **Reach for a skeleton first.** `loading.tsx` on the three server-rendered
 * routes deliberately mirrors each page's geometry, because the point of a
 * skeleton is that nothing moves when the content lands. This is for the cases
 * where there is no geometry to mirror: a list whose length is unknown, a
 * dialog body, a panel that is one paragraph or twenty.
 */
export function LoadingScreen({
  label = "Loading…",
  hint,
  size = "lg",
  className,
}: {
  label?: string;
  /** The second line. Worth setting when the wait has a known reason. */
  hint?: string;
  size?: SpinnerSize;
  className?: string;
}) {
  return (
    <div
      aria-busy="true"
      className={cn(
        "flex min-h-40 flex-1 flex-col items-center justify-center gap-3.5 px-6 py-12 text-center",
        className,
      )}
    >
      <Spinner size={size} label={label} />
      <div className="flex flex-col gap-1">
        <span className="text-[13.5px] font-bold">{label}</span>
        {hint && (
          <span className="max-w-[38ch] text-wrap-pretty text-[12.5px] text-muted-foreground">
            {hint}
          </span>
        )}
      </div>
    </div>
  );
}
