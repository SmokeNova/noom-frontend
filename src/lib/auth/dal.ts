import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api/server";
import {
  ONBOARDING_START,
  SESSION_COOKIE_NAMES,
  SIGNED_IN_HOME,
  SIGN_IN_PATH,
} from "@/lib/auth/routes";

/**
 * The data access layer for "who is signed in".
 *
 * Everything that gates a route goes through here rather than through
 * `proxy.ts`. The proxy sees a cookie and nothing more; only the API can say
 * whether that cookie is a live session, so the proxy's redirect is an
 * optimisation and *this* is the check. Next.js recommends exactly this split,
 * and it is the reason a stolen-then-revoked cookie cannot open `/library`.
 */

/** The `GET /me` payload. Mirrors `MeResponse` in the API's `users.service.ts`. */
export interface Me {
  supportSession?: { expiresAt: string; remainingMs: number };
  user: {
    id: string;
    email: string;
    name: string;
    image: string | null;
    emailVerified: boolean;
  };
  profile: {
    displayName: string | null;
    avatarUrl: string | null;
    defaultVisibility: "private" | "link";
    /** Whether a new recording gets a transcript without being asked (§12). */
    transcriptsEnabled: boolean;
  };
  onboarding: {
    completed: boolean;
    completedAt: string | null;
  };
  /**
   * The allowance is **ten recordings of up to five minutes** — there is no
   * per-user byte total and deliberately no storage meter in the product UI.
   */
  usage: {
    videoCount: number;
    maxVideos: number;
    maxVideoDurationSec: number;
    storageBytes: number;
    /**
     * Generations spent, and the cap. Unlike `videoCount` this is **never
     * given back** — deleting a transcript does not un-call the model — so the
     * two meters need different copy even though they look alike.
     */
    transcriptCount: number;
    maxTranscripts: number;
  };
  uploadsEnabled: boolean;
  /**
   * Whether the API has an AI provider configured at all.
   *
   * Distinct from `profile.transcriptsEnabled`, and the pair is what lets this
   * app render three states rather than two: the feature does not exist on this
   * deployment (hide it entirely, Settings toggle included — a switch for
   * something that cannot happen is worse than no switch), the user has it off,
   * and the user has it on.
   */
  aiEnabled: boolean;
}

/**
 * `cache()` memoizes this for the duration of one server render, so a layout
 * and the page inside it asking "who am I" is one request to the API, not two.
 * It is per-request by construction — there is no cross-user cache here to get
 * wrong.
 */
export const getMe = cache(async (): Promise<Me | null> => {
  const response = await apiFetch("/me");

  // 401 is an ordinary answer: signed out, or a cookie the API no longer honours.
  if (response.status === 401) return null;

  /**
   * Anything else throws, and it has to: this is *who is signed in*, and there
   * is no safe default for that — rendering the app as nobody would show an
   * empty library to someone with ten recordings in it.
   *
   * What changed is the shape. It used to be a bare `Error`, which reached the
   * error boundary as a sentence about a status code; an `ApiError` carries
   * whether the API refused or was simply unreachable, which is the difference
   * between "something is broken" and "try that again". `apiFetch` has already
   * converted a dropped connection or a timeout into one of these.
   */
  if (!response.ok) {
    throw new ApiError(
      response.status,
      "me_failed",
      `GET /me failed with ${response.status}`,
    );
  }

  return (await response.json()) as Me;
});

/** For protected routes. Sends anyone without a live session to sign in. */
export async function requireUser(): Promise<Me> {
  const me = await getMe();
  if (!me) redirect(SIGN_IN_PATH);
  return me;
}

/**
 * For the app proper. Onboarding is the only protected area a user who has not
 * finished it may see, so this is where "you still owe us two answers" turns
 * into a redirect — and, more to the point, where having finished stops sending
 * them back. That state lives in Postgres, not in a client store, which is what
 * makes it survive a new browser.
 */
export async function requireOnboardedUser(): Promise<Me> {
  const me = await requireUser();
  if (!me.onboarding.completed) redirect(ONBOARDING_START);
  return me;
}

/** For `/onboarding/*`: signed in, and not already done. */
export async function requireOnboardingUser(): Promise<Me> {
  const me = await requireUser();
  if (me.onboarding.completed) redirect(SIGNED_IN_HOME);
  return me;
}

/**
 * For sign-in and sign-up pages. Unlike the proxy's optimistic cookie check,
 * this resolves the session before redirecting so a revoked session can reach
 * the form and recover instead of bouncing between `/login` and `/library`.
 */
export async function redirectAuthenticatedUser(): Promise<void> {
  const cookieStore = await cookies();
  if (!SESSION_COOKIE_NAMES.some((name) => cookieStore.has(name))) return;

  const me = await getMe();
  if (!me) return;

  redirect(me.onboarding.completed ? SIGNED_IN_HOME : ONBOARDING_START);
}
