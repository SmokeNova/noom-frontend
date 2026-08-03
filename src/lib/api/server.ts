import "server-only";
import { cookies } from "next/headers";
import { serverEnv } from "@/lib/env";

/**
 * Calling the NestJS API from Server Components, Server Actions and Route
 * Handlers.
 *
 * This is the *second* way requests reach the API and it is not a duplicate of
 * the `/api/[...path]` proxy. The proxy exists for the browser, which must stay
 * on one origin so the session cookie is first-party (§2.4.2). Code already
 * running on the server has no such constraint, so it skips the extra hop and
 * talks to the upstream directly — going out through our own proxy would mean a
 * server calling itself over HTTP to reach the same place.
 *
 * What both paths share, and what this file exists to keep honest: the session
 * cookie is forwarded (the API resolves the session from it) and
 * `x-proxy-secret` is attached (the API rejects anything without it, §2.4.4).
 */

/**
 * Longer than a healthy call needs, shorter than the platform's own limit.
 *
 * The failure this bounds is specific: a Render free instance that has spun
 * down takes ~1 minute to answer its first request, and because the browser
 * reaches the API through this server the symptom is a hung page render rather
 * than a slow fetch. Failing at 10 s produces a legible error instead of a
 * gateway timeout somebody has to guess at (§2.3).
 */
const REQUEST_TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    /** The API's machine-readable `error` code, when it sent one. */
    readonly code: string | undefined,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Fetches `path` (e.g. `/me`) from the API, returning the raw `Response` so
 * callers can branch on a status rather than catch an exception — 401 from
 * `/me` is an ordinary answer, not a failure.
 */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  // `cookies()` first, and not only for readability: reading it is what marks the
  // caller dynamic. Touching the environment before it means a build with no
  // environment (which is what CI runs) fails while prerendering a route that
  // was never static to begin with.
  const cookieHeader = (await cookies()).toString();
  const { INTERNAL_API_URL, PROXY_SHARED_SECRET } = serverEnv();

  const headers = new Headers(init.headers);
  headers.set("cookie", cookieHeader);
  if (PROXY_SHARED_SECRET) headers.set("x-proxy-secret", PROXY_SHARED_SECRET);
  if (init.body !== undefined && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  return fetch(`${INTERNAL_API_URL}${path}`, {
    ...init,
    headers,
    // Session-scoped data. Caching it would serve one user's answer to another.
    cache: "no-store",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}

/** As `apiFetch`, but throws `ApiError` on a non-2xx and parses the body. */
export async function apiJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await apiFetch(path, init);
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const error = (body ?? {}) as { error?: string; message?: string };
    throw new ApiError(
      response.status,
      error.error,
      error.message ?? `Request to ${path} failed with ${response.status}`,
    );
  }

  return body as T;
}
