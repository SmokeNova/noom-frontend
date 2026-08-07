import type { NextConfig } from "next";

/**
 * Deliberately almost empty, and the security headers are **not** here.
 *
 * They used to be: `headers()` set `frame-ancestors *` on `/embed/:path*` and
 * `'none'` everywhere else. That stopped working the day `proxy.ts` started
 * sending a full Content-Security-Policy, because a CSP set on the proxy's
 * response *replaces* the configured one rather than being combined with it —
 * so the framing rule vanished from every page in the app without a single
 * error, and the only sign was the header missing from a `curl -D-` of the
 * built site.
 *
 * The policy needs a per-request nonce, which a static config cannot produce, so
 * the proxy had to own it. `lib/security/csp.ts` is now the one place any of
 * this is decided, framing included.
 */
const nextConfig: NextConfig = {};

export default nextConfig;
