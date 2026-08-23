import type { NextConfig } from "next";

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

export default nextConfig;
