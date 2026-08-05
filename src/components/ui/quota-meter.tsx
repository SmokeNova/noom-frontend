import { cn } from "@/lib/utils"

/**
 * A used-of-total bar, for the two allowances this app rations.
 *
 * Extracted rather than copied a third time: the sidebar had one of these
 * inline for video slots, and transcripts needed the same thing in two more
 * places with different copy and a different meaning for "used up". The shape
 * is the same, so the component is — what differs is the text, which is the
 * caller's.
 *
 * The bar changes colour twice. Amber from 80% is a warning that the end is in
 * sight; destructive at 100% is a statement that something the user can still
 * click has stopped working. Both come from theme tokens, so a custom primary
 * colour never collides with them.
 */
export function QuotaMeter({
  label,
  used,
  total,
  hint,
  tone = "primary",
  className,
}: {
  label: string
  used: number
  total: number
  /** A line under the bar. Where "and you don't get these back" belongs. */
  hint?: string
  /** `plain` drops the tinted card, for use inside one. */
  tone?: "primary" | "plain"
  className?: string
}) {
  // `total` of zero would divide to NaN and render a bar of `width: NaN%`,
  // which browsers treat as 100% — a full meter for an allowance nobody has.
  const percent = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0
  const state = percent >= 100 ? "full" : percent >= 80 ? "low" : "ok"

  return (
    <div
      data-state={state}
      className={cn(
        "group/quota flex flex-col gap-2 rounded-2xl p-3.5",
        tone === "primary" ? "bg-primary-soft" : "border border-border",
        className
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-bold">{label}</span>
        <span className="font-mono text-[11.5px] tabular-nums opacity-70">
          {used}/{total}
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-black/8 dark:bg-white/10">
        <div
          className={cn(
            "h-full rounded-full transition-[width]",
            state === "full"
              ? "bg-destructive"
              : state === "low"
                ? "bg-amber-500"
                : "bg-primary"
          )}
          style={{ width: `${percent}%` }}
        />
      </div>

      {hint && (
        <span
          className={cn(
            "text-wrap-pretty font-mono text-[11.5px]",
            tone === "primary" ? "text-primary" : "text-muted-foreground"
          )}
        >
          {hint}
        </span>
      )}
    </div>
  )
}
