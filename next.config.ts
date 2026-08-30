import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

/**
 * Security headers deliberately live in `proxy.ts`, not `headers()` here.
 *
 * The proxy owns the complete Content-Security-Policy because it can mint the
 * per-request nonce used by Next and `next-themes`. Setting another CSP through
 * this static config would not merge with the proxy's value: one response
 * header replaces the other, which can silently drop directives such as
 * `frame-ancestors`. Keep `lib/security/csp.ts` as the single policy source.
 */
const nextConfig: NextConfig = {};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  telemetry: false,
  sourcemaps: {
    // Local and preview builds do not need to emit or upload source maps. A
    // production build enables this only when the server-side token exists.
    disable: !process.env.SENTRY_AUTH_TOKEN,
    deleteSourcemapsAfterUpload: true,
  },
  webpack: {
    treeshake: {
      removeDebugLogging: true,
      excludeReplayIframe: true,
      excludeReplayShadowDOM: true,
    },
  },
});
