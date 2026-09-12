import { scrubSentryBreadcrumb, scrubSentryEvent } from "./sentry-privacy";

export function sentryRuntimeOptions(
  dsn: string | undefined,
  traces: string | undefined,
  release: string | undefined,
) {
  return {
    dsn,
    enabled: process.env.NODE_ENV === "production" && Boolean(dsn),
    environment:
      process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
    release,
    tracesSampleRate: sampleRate(traces, 0.05),
    sendDefaultPii: false,
    attachStacktrace: true,
    maxBreadcrumbs: 50,
    beforeSend: scrubSentryEvent,
    beforeSendTransaction: scrubSentryEvent,
    beforeBreadcrumb: scrubSentryBreadcrumb,
  };
}

function sampleRate(raw: string | undefined, fallback: number): number {
  if (raw === undefined || raw.trim() === "") return fallback;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 && value <= 1 ? value : fallback;
}
