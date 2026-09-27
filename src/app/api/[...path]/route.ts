import { NextResponse, type NextRequest } from "next/server";
import { serverEnv } from "@/lib/env";
import { reportError } from "@/lib/observability/report-error";

/**
 * The same-origin API proxy (IMPLEMENTATION_PLAN §2.4.2).
 *
 * The browser only ever talks to this origin; everything under `/api/*` is
 * forwarded server-to-server to the NestJS deployment with the `/api` prefix
 * stripped. That is not a stylistic choice. The web app is on `vercel.app` and
 * the API on `onrender.com` — different registrable domains, so a cookie set by
 * the API would be third-party and Safari would drop it outright. Forwarding
 * here means the `Set-Cookie` arrives on a response from the origin the browser
 * actually requested, which makes the session cookie host-only and first-party
 * in every browser.
 *
 * **Not `next.config` rewrites.** Rewrites to an external destination drop
 * `Set-Cookie` (vercel/next.js#29488) — sign-in would appear to succeed and the
 * session would silently never persist, which reads as an auth bug rather than
 * a proxy one.
 */

const HOP_BY_HOP = new Set([
  "connection",
  "keep-alive",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length",
]);

// Node fetch transparently decompresses upstream responses. Forwarding the
// upstream encoding or validator with those decoded bytes makes the browser
// attempt to decompress JSON again (ERR_CONTENT_DECODING_FAILED).
const DECODED_RESPONSE_HEADERS = ["content-encoding", "etag"];

/**
 * Long enough for a cold Render instance to be worth waiting for, short enough
 * to fail before the platform's own function limit does. A free instance that
 * has spun down takes ~1 minute on its first request, so without this the user
 * gets an opaque gateway error; with it they get a 504 that says so (§2.3).
 */
const UPSTREAM_TIMEOUT_MS = 15_000;

async function handler(
  req: NextRequest,
  ctx: { params: Promise<{ path: string[] }> },
) {
  const { INTERNAL_API_URL, PROXY_SHARED_SECRET } = serverEnv();
  const { path } = await ctx.params;
  const url = `${INTERNAL_API_URL}/${path.join("/")}${req.nextUrl.search}`;
  const isMaintenanceStream =
    req.method === "GET" && path.join("/") === "maintenance/events";

  const headers = new Headers();
  req.headers.forEach((value, key) => {
    if (!HOP_BY_HOP.has(key)) headers.set(key, value);
  });

  // Let the API rate-limit and geo-locate the real caller rather than this server.
  const forwardedFor = req.headers.get("x-forwarded-for") ?? "";
  headers.set("x-forwarded-for", forwardedFor);
  headers.set("x-real-ip", forwardedFor.split(",")[0]?.trim() ?? "");
  headers.set("x-forwarded-host", req.nextUrl.host);
  if (PROXY_SHARED_SECRET) headers.set("x-proxy-secret", PROXY_SHARED_SECRET);

  let upstream: Response;
  try {
    upstream = await fetch(url, {
      method: req.method,
      headers,
      body:
        req.method === "GET" || req.method === "HEAD" ? undefined : req.body,
      // Required by undici whenever a request body is a stream.
      duplex: "half",
      redirect: "manual",
      cache: "no-store",
      // An SSE response is intentionally long-lived. Tie it to the browser
      // request instead of aborting it with the ordinary API timeout.
      signal: isMaintenanceStream
        ? req.signal
        : AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    } as RequestInit & { duplex: "half" });
  } catch (error) {
    const timedOut =
      error instanceof DOMException && error.name === "TimeoutError";
    reportError(error, {
      feature: "api_proxy",
      operation: timedOut ? "upstream_timeout" : "upstream_request",
      level: "warning",
      code: timedOut ? "upstream_timeout" : "upstream_unreachable",
      route: `/${path.join("/")}`,
    });
    return NextResponse.json(
      {
        statusCode: timedOut ? 504 : 502,
        error: timedOut ? "upstream_timeout" : "upstream_unreachable",
        message: timedOut
          ? "The API did not respond in time."
          : "The API could not be reached.",
      },
      { status: timedOut ? 504 : 502 },
    );
  }

  const responseHeaders = new Headers(upstream.headers);
  for (const header of HOP_BY_HOP) responseHeaders.delete(header);
  for (const header of DECODED_RESPONSE_HEADERS) responseHeaders.delete(header);

  /**
   * The line that makes auth work. `Headers.get('set-cookie')` joins multiple
   * cookies with a comma and corrupts them; `getSetCookie()` returns them as an
   * array. Clearing and re-appending is what preserves each one intact.
   */
  responseHeaders.delete("set-cookie");
  const response = new NextResponse(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
  for (const cookie of upstream.headers.getSetCookie()) {
    response.headers.append("set-cookie", cookie);
  }

  return response;
}

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const PUT = handler;
export const DELETE = handler;
export const HEAD = handler;
export const OPTIONS = handler;

/** Every call is session-scoped; none of it may be cached or prerendered. */
export const dynamic = "force-dynamic";
