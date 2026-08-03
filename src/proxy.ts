import { NextResponse, type NextRequest } from "next/server";
import {
  NEXT_PARAM,
  SESSION_COOKIE_NAMES,
  SIGNED_IN_HOME,
  SIGN_IN_PATH,
  isAuthPath,
  isProtectedPath,
} from "@/lib/auth/routes";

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
 * before any of that route's server work happens, and a signed-in user landing
 * on `/login` is bounced to their library instead of being shown a form they
 * cannot use.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSessionCookie = SESSION_COOKIE_NAMES.some((name) => req.cookies.has(name));

  if (isProtectedPath(pathname) && !hasSessionCookie) {
    const signIn = new URL(SIGN_IN_PATH, req.nextUrl);
    // Come back here after signing in — `safeNextPath` rejects anything that is
    // not a path of ours before it is used.
    signIn.searchParams.set(NEXT_PARAM, `${pathname}${req.nextUrl.search}`);
    return NextResponse.redirect(signIn);
  }

  if (isAuthPath(pathname) && hasSessionCookie) {
    return NextResponse.redirect(new URL(SIGNED_IN_HOME, req.nextUrl));
  }

  return NextResponse.next();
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
