"use client";

import { createAuthClient } from "better-auth/react";
import { emailOTPClient } from "better-auth/client/plugins";

/**
 * The browser's half of auth.
 *
 * It posts to `/api/auth/*` **on this origin**, which the Route Handler at
 * `app/api/[...path]` forwards to the NestJS API. That indirection is the whole
 * design: the response the browser receives comes from the origin it asked, so
 * the session cookie is host-only and first-party, with no `SameSite=None` for
 * Safari to reject and no CORS preflight (§2.4.2).
 *
 * **No `baseURL`, on purpose.** IMPLEMENTATION_PLAN §7.4 says to pass the
 * relative `'/api/auth'`; Better Auth 1.6 rejects that — `getBaseURL` runs the
 * value through `assertHasProtocol` and throws `Invalid base URL`. Omitting it
 * resolves `window.location.origin + basePath`, which is the same target and
 * the same reasoning, so the plan's intent survives its instruction.
 *
 * `basePath` is stated rather than defaulted because it is a real coupling:
 * change it and the proxy route, the API's `AUTH_BASE_PATH` and this client all
 * have to move together.
 */
export const authClient = createAuthClient({
  basePath: "/api/auth",
  plugins: [emailOTPClient()],
});

export const { signIn, signUp, signOut } = authClient;
