"use client";

import { toast } from "@/components/ui/toast";

export type NotificationType =
  "success" | "error" | "info" | "warning" | "loading";

export interface NotificationOptions {
  description?: string;
  /** A stable ID updates an existing notification instead of stacking another. */
  id?: string;
}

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
 * That last case is the one this app had no answer for. An action that
 * failed simply un-pressed itself, and a dismissed AI title that did not save
 * looked saved until the next reload — both are actions with no result, which
 * teaches people the app is unreliable in a way an error message never does.
 *
 * `title` is the sentence; `description` is optional detail. Failures do not
 * auto-dismiss: they are the ones worth reading, and one that vanishes while
 * somebody is looking elsewhere is a failure they never learn about.
 */
export const notify = {
  success(title: string, options: NotificationOptions = {}): string {
    return add("success", title, options);
  },
  error(title: string, options: NotificationOptions = {}): string {
    return add("error", title, options);
  },
  info(title: string, options: NotificationOptions = {}): string {
    return add("info", title, options);
  },
  warning(title: string, options: NotificationOptions = {}): string {
    return add("warning", title, options);
  },
  loading(title: string, options: NotificationOptions = {}): string {
    return add("loading", title, options);
  },
  update(
    id: string,
    type: NotificationType,
    title: string,
    options: Omit<NotificationOptions, "id"> = {},
  ): void {
    toast.update(id, {
      title,
      description: options.description,
      type,
      timeout: timeoutFor(type),
      priority: type === "error" ? "high" : "low",
    });
  },
  dismiss(id?: string): void {
    toast.close(id);
  },
};

export function toastError(title: string, description?: string): void {
  notify.error(title, { description });
}

export function toastSuccess(title: string, description?: string): void {
  notify.success(title, { description });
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
  if (error instanceof Error && error.name === "ApiError" && error.message)
    return error.message;
  return fallback;
}

function add(
  type: NotificationType,
  title: string,
  options: NotificationOptions,
): string {
  return toast.add({
    id: options.id ?? notificationId(type, title, options.description),
    title,
    description: options.description,
    type,
    timeout: timeoutFor(type),
    priority: type === "error" ? "high" : "low",
  });
}

function timeoutFor(type: NotificationType): number {
  switch (type) {
    case "error":
    case "loading":
      return 0;
    case "warning":
      return 7000;
    case "info":
      return 5000;
    case "success":
      return 4000;
  }
}

function notificationId(
  type: NotificationType,
  title: string,
  description?: string,
): string {
  const value = `${type}:${title}:${description ?? ""}`;
  let hash = 5381;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 33) ^ value.charCodeAt(index);
  }
  return `noom-${type}-${hash >>> 0}`;
}
