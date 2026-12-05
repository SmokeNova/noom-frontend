import { NextResponse, type NextRequest } from "next/server";
import {
  NEXT_PARAM,
  SESSION_COOKIE_NAMES,
  SIGN_IN_PATH,
  SUPPORT_SIGN_IN_PATH,
  isProtectedPath,
} from "@/lib/auth/routes";
import { contentSecurityPolicy, generateNonce } from "@/lib/security/csp";
import { getMaintenanceStatus } from "@/lib/maintenance/server";
import { maintenanceDestination } from "@/lib/maintenance/routing";

/**
 * Optimistic route protection. (Next.js 16 renamed Middleware to Proxy; same
 * file convention, same runtime, new name.)
 *
 * This runs on every request, including prefetches, so it does exactly one
 * thing: look for the session cookie. It does **not** ask the API whether that
 * cookie is valid — a network call on every navigation would be slow, and it
 * would run on links the user only hovered over.
 *
 * So this is a redirect optimisation, not a security boundary. The real check
 * is `requireUser()` in `lib/auth/dal.ts`, which the protected layouts await
 * and which resolves the session against the database. Someone holding a
 * revoked cookie gets past this and is stopped there, one render later, having
 * seen nothing.
 *
 * What it buys: a signed-out user clicking a `/library` link is redirected
 * before any of that route's server work happens.
 *
 * Auth pages deliberately do not redirect from this cookie-only check. A
 * revoked or orphaned cookie is indistinguishable from a live one here; sending
 * it from `/login` to `/library` would make the protected layout send it back
 * again forever. Those pages resolve the session against the API instead.
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const supportSignIn = pathname === SUPPORT_SIGN_IN_PATH;
  // Keep the fragment on the isolated handoff screen even during maintenance.
  // The backend still gates the redemption request.
  const maintenanceTarget = supportSignIn
    ? null
    : maintenanceDestination(pathname, await getMaintenanceStatus());

  if (maintenanceTarget) {
    return withSecurityHeaders(
      NextResponse.redirect(new URL(maintenanceTarget, req.nextUrl)),
      null,
    );
  }

  const hasSessionCookie = SESSION_COOKIE_NAMES.some((name) => req.cookies.has(name));

  if (isProtectedPath(pathname) && !hasSessionCookie) {
    const signIn = new URL(SIGN_IN_PATH, req.nextUrl);
    // Come back here after signing in — `safeNextPath` rejects anything that is
    // not a path of ours before it is used.
    signIn.searchParams.set(NEXT_PARAM, `${pathname}${req.nextUrl.search}`);
    return withSecurityHeaders(NextResponse.redirect(signIn), null);
  }

  /**
   * The nonce has to exist before the render, which is the whole reason the CSP
   * is minted here rather than in `next.config.ts`: a per-request random value
   * cannot come from a static config.
   *
   * It goes on the **request** as well as the response, and both matter for
   * different reasons. Next.js reads the request's `Content-Security-Policy`,
   * pulls the `'nonce-…'` out of it and stamps that on its own script tags; the
   * root layout reads `x-nonce` to stamp the one inline script we wrote
   * ourselves. Set only on the response, the header would be enforced by the
   * browser against a page whose scripts carry no nonce at all — a blank page,
   * every time.
   */
  const nonce = generateNonce();
  const csp = contentSecurityPolicy(
    nonce,
    process.env.NODE_ENV === "development",
  );

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = withSecurityHeaders(
    NextResponse.next({ request: { headers: requestHeaders } }),
    csp,
  );
  if (supportSignIn) {
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
  }
  return response;
}

/**
 * The headers every response from this app carries.
 *
 * A redirect gets the small headers and no CSP: there is no document to apply a
 * policy to, and no nonce was minted for one.
 */
function withSecurityHeaders(response: NextResponse, csp: string | null): NextResponse {
  if (csp) response.headers.set("Content-Security-Policy", csp);

  // Prevent browsers from treating a response as an executable content type
  // merely because its bytes happen to resemble one.
  response.headers.set("X-Content-Type-Options", "nosniff");
  /**
   * `strict-origin-when-cross-origin` is already Next's default; it is spelled
   * out because of what the URLs here contain. A watch URL *is* the credential
   * for a `link` video (§9.1), so leaking the full path in a `Referer` to
   * whatever a viewer clicks through to would hand out access.
   */
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  /**
   * The recorder asks for `display-capture` and `microphone` on this origin and
   * must keep them; nothing here has any business with the rest. `camera=()` is
   * the notable one — camera capture was removed by product decision, so a
   * request for it is a bug or worse.
   */
  response.headers.set(
    "Permissions-Policy",
    "camera=(), geolocation=(), payment=(), usb=(), display-capture=(self), microphone=(self)",
  );

  return response;
}

export const config = {
  /**
   * Everything except Next's own assets and the API proxy.
   *
   * `/api/*` is excluded deliberately: those requests carry the session cookie
   * to the API and must pass through untouched — redirecting an unauthenticated
   * `POST /api/auth/sign-in/email` to the sign-in *page* would make signing in
   * impossible, and this matcher is the only thing standing between the two.
   */
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)"],
};
