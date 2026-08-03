import { AlertCircle } from "lucide-react";

/**
 * The one message that belongs to the form rather than to a field — a rejected
 * sign-in, a rate limit, an unreachable API.
 *
 * `role="alert"` so a screen reader announces it when it appears: the visual
 * cue is a colour change next to a button the user just pressed, which is
 * exactly the kind of feedback that is easy to miss.
 */
export function FormError({ children }: { children: React.ReactNode }) {
  if (!children) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-2xl border border-destructive/35 bg-destructive-soft px-4 py-3 text-[13.5px] font-semibold text-destructive"
    >
      <AlertCircle className="mt-px size-4 flex-none" strokeWidth={2.25} />
      <span className="text-wrap-pretty">{children}</span>
    </div>
  );
}
