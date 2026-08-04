import type { NextConfig } from "next";

/**
 * Framing policy (§9.2, §14.3).
 *
 * `/embed/:slug` exists to be put in somebody else's page, so it says
 * `frame-ancestors *`. Every other route says `'none'`, which is the half that
 * matters: without it the sign-in page and the library are frameable by
 * anything, which is the setup for a clickjacking attack on a "delete" button.
 *
 * **What stops a private video being embedded is not this header.** It is that a
 * cross-site iframe sends no `SameSite=Lax` cookies, so the embed's server
 * render reaches the API with no session and no password cookie — and the access
 * guard answers 404 or asks for a password exactly as it would for a stranger.
 * The one video that survives that is an unprotected `link` video, which is
 * precisely the set §14.3 says may be embedded.
 */
const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/embed/:path*",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors *" }],
      },
      {
        // Everything that is not the embed route. Next matches in order, so the
        // negative lookahead is what keeps this from overriding the rule above.
        source: "/((?!embed).*)",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'none'" }],
      },
    ];
  },
};

export default nextConfig;
