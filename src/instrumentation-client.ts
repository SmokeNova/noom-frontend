import * as Sentry from "@sentry/nextjs";
import { SUPPORT_SIGN_IN_PATH } from "@/lib/auth/routes";
import { sentryRuntimeOptions } from "@/lib/observability/sentry-config";

// The fragment is a one-time credential until the landing page removes it.
if (window.location.pathname !== SUPPORT_SIGN_IN_PATH) {
  Sentry.init(
    sentryRuntimeOptions(
      process.env.NEXT_PUBLIC_SENTRY_DSN,
      process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE,
      process.env.NEXT_PUBLIC_SENTRY_RELEASE,
    ),
  );
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
