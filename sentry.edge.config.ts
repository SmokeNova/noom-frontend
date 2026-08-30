import * as Sentry from "@sentry/nextjs";
import { sentryRuntimeOptions } from "./src/lib/observability/sentry-config";

Sentry.init(
  sentryRuntimeOptions(
    process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN,
    process.env.SENTRY_TRACES_SAMPLE_RATE ??
      process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE,
    process.env.SENTRY_RELEASE ?? process.env.NEXT_PUBLIC_SENTRY_RELEASE,
  ),
);
