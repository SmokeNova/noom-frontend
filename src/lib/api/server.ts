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

/**
 * What went wrong, at the coarsest grain a person could act on.
 *
 * `offline` and `timeout` are not the API refusing anything — nothing reached
 * it, or nothing came back — and the honest thing to tell someone is "we
 * couldn't reach Noom", with a retry that might genuinely work. `http` is the
 * API answering, and then `status` and `code` say what it answered.
 */
export type ApiFailure = "http" | "offline" | "timeout";

export class ApiError extends Error {
  constructor(
    /** 0 for a request that never got an answer. */
    readonly status: number,
    /** The API's machine-readable `error` code, when it sent one. */
    readonly code: string | undefined,
    message: string,
    readonly failure: ApiFailure = "http",
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** True when nothing reached the API — worth a retry, unlike a 404. */
  get isUnreachable(): boolean {
    return this.failure !== "http";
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

  try {
    return await fetch(`${INTERNAL_API_URL}${path}`, {
      ...init,
      headers,
      // Session-scoped data. Caching it would serve one user's answer to another.
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (cause) {
    /**
     * `fetch` rejects for exactly two reasons that matter here, and neither is
     * an answer from the API: the connection could not be made (a `TypeError`,
     * which is also what a DNS failure and a refused socket look like) or the
     * 10-second signal fired (`TimeoutError`).
     *
     * Turning both into an `ApiError` is what lets a caller tell "the API said
     * no" from "the API said nothing" — and, one level up, lets a page render
     * *retry* rather than *this does not exist*. A bare `TypeError` reaching an
     * error boundary carries a message about `fetch failed` and nothing else.
     */
    throw toUnreachable(path, cause);
  }
}

function toUnreachable(path: string, cause: unknown): ApiError {
  const timedOut = cause instanceof Error && cause.name === "TimeoutError";

  return new ApiError(
    0,
    timedOut ? "api_timeout" : "api_unreachable",
    timedOut
      ? `Request to ${path} timed out after ${REQUEST_TIMEOUT_MS}ms`
      : `Could not reach the API for ${path}`,
    timedOut ? "timeout" : "offline",
  );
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
