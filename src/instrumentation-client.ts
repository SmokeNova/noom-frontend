import * as Sentry from "@sentry/nextjs";
import { sentryRuntimeOptions } from "@/lib/observability/sentry-config";

Sentry.init(
  sentryRuntimeOptions(
    process.env.NEXT_PUBLIC_SENTRY_DSN,
    process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE,
    process.env.NEXT_PUBLIC_SENTRY_RELEASE,
  ),
);

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
