/**
 * Which routes need a session, and how a redirect back to one is spelled.
 *
 * Imported by `proxy.ts`, by server layouts and by the sign-in form, so it must
 * stay free of `server-only` imports and of anything Node-specific.
 */

/**
 * Better Auth's session cookie. Two names because the `__Secure-` prefix is
 * added when the API marks the cookie `Secure`, which it does in production and
 * not over local http — the browser sends whichever it was given, so both are
 * checked (`advanced.defaultCookieAttributes` in the API).
 *
 * Nothing here reads the *value*: it is a signed opaque token that only the API
 * can verify. Presence is the whole signal, and that is exactly as much as an
 * optimistic check is allowed to rely on.
 */
export const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
] as const;

/** Everything under these prefixes requires a session. */
const PROTECTED_PREFIXES = ["/library", "/settings", "/record", "/onboarding"] as const;

/** Sign-in and sign-up: pointless once you have a session. */
const AUTH_PREFIXES = ["/login", "/signup"] as const;

/**
 * Public by omission: `/` and `/v/:slug` are deliberately reachable signed out.
 * The watch page is the product's whole point — a shared link that works for
 * someone with no account (§9.1).
 */
export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => isUnder(pathname, prefix));
}

export function isAuthPath(pathname: string): boolean {
  return AUTH_PREFIXES.some((prefix) => isUnder(pathname, prefix));
}

export const SIGNED_IN_HOME = "/library";
export const SIGN_IN_PATH = "/login";
export const ONBOARDING_START = "/onboarding/workspace";
export const SUPPORT_SIGN_IN_PATH = "/support/sign-in";

/** The query parameter carrying where the user was headed before sign-in. */
export const NEXT_PARAM = "next";

/**
 * Narrows a `?next=` value to something safe to `push`.
 *
 * Anything absolute is refused, including the protocol-relative `//evil.test`
 * that a naive `startsWith("/")` check waves through — that is the open-redirect
 * bug, and a sign-in page is where phishing looks for it.
 */
export function safeNextPath(value: string | null | undefined, fallback = SIGNED_IN_HOME): string {
  if (!value?.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}

function isUnder(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}
