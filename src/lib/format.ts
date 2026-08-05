/**
 * Formatting shared by the player, the scrubber, the transcript, the chapter
 * list, the comment thread and the recording banner.
 *
 * It lived in `mock-data.ts` while the only things that needed a clock were
 * mock. Six real components need one now, and none of them should be importing
 * from a file whose job is to disappear.
 */

/** `93` → `1:33`. Seconds in, `m:ss` out. */
export function formatClock(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds) ? Math.max(0, totalSeconds) : 0;
  const m = Math.floor(safe / 60);
  const s = Math.floor(safe % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

/** The same, from the milliseconds the API speaks in. */
export function formatClockMs(ms: number): string {
  return formatClock(ms / 1000);
}

/**
 * "2 minutes ago" up to a week, then a date — which is how someone actually
 * reads a comment thread. "94 days ago" is arithmetic, not information.
 */
export function formatRelativeTime(iso: string): string {
  const then = new Date(iso);
  const seconds = Math.floor((Date.now() - then.getTime()) / 1000);

  if (seconds < 45) return "just now";
  if (seconds < 90) return "a minute ago";

  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} minutes ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.round(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;

  return then.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    ...(then.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }),
  });
}

/**
 * `yyyy-mm-dd` → a `Date` at **local** midnight, or null if it is not a date.
 *
 * Not `new Date(value)`. The one-argument constructor reads a bare `yyyy-mm-dd`
 * as UTC midnight, which is the previous day everywhere west of Greenwich — so
 * a link set to expire on the 5th shows as the 4th for half the world, and the
 * bug never reproduces for whoever wrote it.
 */
export function parseLocalDate(value: string | null | undefined): Date | null {
  if (!value) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

/** A local `Date` → `yyyy-mm-dd`. Never `toISOString()`, which converts to UTC first. */
export function toISODate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The label on a date control: "5 Aug 2026", in the reader's own locale. */
export function formatDateLabel(date: Date): string {
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/**
 * `plural(1, "view")` → `"1 view"`, `plural(0, "view")` → `"0 views"`.
 *
 * Small enough to inline, and it was inlined — which is why the library said
 * "1 videos" and the video page said "1 viewers". A ternary at every call site
 * is a rule each author has to remember; a function is one they can only get
 * wrong by not using it.
 */
export function plural(count: number, singular: string, pluralForm?: string): string {
  return `${count} ${count === 1 ? singular : (pluralForm ?? `${singular}s`)}`;
}
