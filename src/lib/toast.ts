"use client";

import { toast } from "@/components/ui/toast";

/**
 * Transient feedback, for the failures that must **not** replace the page.
 *
 * The rule for choosing between this and the other two error surfaces:
 *
 * - an error boundary when the page could not be built at all;
 * - `InlineError` when one region of a working page could not be built;
 * - a toast when something the user *did* failed, and the page they are looking
 *   at is still correct.
 *
 * That last case is the one this app had no answer for. A move-to-folder that
 * failed simply un-pressed itself, and a dismissed AI title that did not save
 * looked saved until the next reload — both are actions with no result, which
 * teaches people the app is unreliable in a way an error message never does.
 *
 * `title` is the sentence; `description` is optional detail. Failures do not
 * auto-dismiss: they are the ones worth reading, and one that vanishes while
 * somebody is looking elsewhere is a failure they never learn about.
 */
export function toastError(title: string, description?: string): void {
  toast.add({ title, description, type: "error", timeout: 0 });
}

export function toastSuccess(title: string, description?: string): void {
  toast.add({ title, description, type: "success", timeout: 4000 });
}

/**
 * The message to show for a thrown value, never the raw one.
 *
 * The API's `message` is written for people and is safe to show; anything else
 * — a `TypeError` from a dropped connection, a stringified object — is not, so
 * it collapses to the fallback. This is the one place that decision is made, so
 * a component cannot accidentally render an exception at somebody.
 */
export function messageOf(error: unknown, fallback: string): string {
  if (error instanceof Error && error.name === "ApiError" && error.message) return error.message;
  return fallback;
}
