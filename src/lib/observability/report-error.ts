import * as Sentry from "@sentry/nextjs";
import { sanitizeOperationPath, scrubText } from "./sentry-privacy";

export type ErrorLevel = "error" | "warning";

export interface ErrorContext {
  feature: string;
  operation: string;
  level?: ErrorLevel;
  status?: number;
  code?: string;
  requestId?: string;
  resourceId?: string;
  route?: string;
  expected?: boolean;
}

const reportedObjects = new WeakSet<object>();
const EXPECTED_CODES = new Set([
  "ai_busy",
  "ai_disabled",
  "not_found",
  "storage_full",
  "storage_paused",
  "too_large",
  "upstream_timeout",
  "upstream_unreachable",
  "video_too_large",
]);

/**
 * The single reporting path for handled failures. Context is deliberately
 * limited to stable diagnostics; recording copy and request payloads are never
 * accepted by this API.
 */
export function reportError(
  error: unknown,
  context: ErrorContext,
): string | undefined {
  if (context.expected || isExpectedError(error) || isAbort(error))
    return undefined;

  if (typeof error === "object" && error !== null) {
    if (reportedObjects.has(error)) return undefined;
    reportedObjects.add(error);
  }

  const exception =
    error instanceof Error ? error : new Error("A non-Error value was thrown");
  logLocally(exception, context);

  return Sentry.captureException(exception, {
    level: context.level ?? "error",
    tags: {
      feature: clean(context.feature) ?? "unknown",
      operation: clean(context.operation) ?? "unknown",
      ...(context.code ? { code: clean(context.code) } : {}),
    },
    contexts: {
      failure: {
        operation: clean(context.operation),
        status: context.status,
        code: clean(context.code),
        requestId: clean(context.requestId),
        resourceId: clean(context.resourceId),
        route: context.route ? sanitizeOperationPath(context.route) : undefined,
      },
    },
  });
}

export function isExpectedError(error: unknown): boolean {
  if (!isApiLikeError(error)) return false;
  return (
    (error.status >= 400 && error.status < 500) ||
    EXPECTED_CODES.has(error.code)
  );
}

function isApiLikeError(
  error: unknown,
): error is { status: number; code: string } {
  if (typeof error !== "object" || error === null) return false;
  const candidate = error as { status?: unknown; code?: unknown };
  return (
    typeof candidate.status === "number" && typeof candidate.code === "string"
  );
}

function isAbort(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === "AbortError" || error.name === "UploadCancelledError")
  );
}

function clean(value: string | undefined): string | undefined {
  return scrubText(value)?.slice(0, 160);
}

function logLocally(error: Error, context: ErrorContext): void {
  if (process.env.NODE_ENV !== "development") return;
  const label = `${clean(context.feature) ?? "unknown"}.${clean(context.operation) ?? "unknown"}`;
  const detail = scrubText(error.stack ?? error.message) ?? error.name;
  console.error(`[Noom] ${label} failed`, detail);
}
