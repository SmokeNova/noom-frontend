/**
 * The Content Security Policy, in one place, because it is the kind of string
 * that grows a directive at a time until nobody can say what it forbids.
 *
 * Every relaxation below is here because something real needs it, and each says
 * which. What is *not* relaxed is `script-src`, which is the directive that
 * matters: it is the one standing between an injected string and code execution,
 * and everything else in this list is a smaller problem.
 *
 * ## script-src: a nonce plus `strict-dynamic`
 *
 * `strict-dynamic` discards the host allow-list entirely — `'self'` included —
 * and trusts only scripts carrying the nonce, plus whatever *those* scripts load
 * at runtime. That is exactly the shape of a Next.js page: one nonced bootstrap
 * which then pulls in the chunks it needs. The consequence worth knowing is that
 * an injected `<script src="/legit.js">` is blocked as firmly as an inline one,
 * because it did not come from a trusted script.
 *
 * There is exactly one inline script in this app — the pre-paint theme script in
 * the root layout — and it is handed the nonce explicitly. Next attaches the
 * nonce to its own scripts automatically by parsing this header off the request;
 * it does not do that for a `<script>` we wrote, which is a good way to ship a
 * silently blank-on-first-paint theme.
 *
 * `wasm-unsafe-eval` is required rather than optional: mediabunny decodes and
 * remuxes with WebAssembly, so without it recording — the product — stops
 * working, and it grants nothing an attacker could not already do with a script
 * they were somehow able to run. It is emphatically not `unsafe-eval`.
 *
 * ## Where the media comes from
 *
 * `img-src`, `media-src` and `connect-src` allow **any** https origin, and that
 * is deliberate rather than lazy. Video, thumbnails and avatars are presigned
 * URLs on an object store whose hostname is a deployment detail this app does
 * not know — it is the API's `S3_ENDPOINT`, never sent to the browser, and
 * changing storage provider must not be a change to a header here. Narrowing it
 * would mean a `NEXT_PUBLIC_MEDIA_ORIGIN` that is wrong on the day somebody
 * moves buckets, and the failure would be an app with no thumbnails and no
 * explanation.
 *
 * `blob:` on `img-src` and `media-src` is the recorder: a take is previewed and
 * a poster frame is drawn from object URLs before anything is uploaded.
 *
 * ## style-src: `unsafe-inline`, and why a nonce would not help
 *
 * The `style` **attribute** is not covered by a nonce — nonces apply to
 * elements, and there is nowhere to put one on `style="…"`. This app sets
 * inline styles wherever a value is computed rather than named: the brand mark's
 * size, the quota meter's width, the theme tiles, the user's chosen primary
 * colour. A nonce-only `style-src` would break all of it and buy nothing, since
 * CSS injection is not the threat CSP is carrying its weight against here.
 */
export function contentSecurityPolicy(
  nonce: string,
  isDev: boolean,
  { framable }: { framable: boolean },
): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'wasm-unsafe-eval'${
      // React reconstructs server stacks with `eval` in development only.
      isDev ? " 'unsafe-eval'" : ""
    }`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data: https:",
    "media-src 'self' blob: https:",
    // `blob:` because mediabunny runs its decode work in a worker it creates.
    "worker-src 'self' blob:",
    "font-src 'self' data:",
    // The bucket PUTs, and in development the dev server's HMR socket.
    `connect-src 'self' blob: https:${isDev ? " ws: wss:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    /**
     * Framing, and **this is now the only place it is decided.**
     *
     * It used to live in `next.config.ts`, and moving it was not a tidy-up: a
     * `Content-Security-Policy` set on the proxy's response *replaces* the one
     * `headers()` configured rather than joining it, so the moment this file
     * started sending a CSP at all, `frame-ancestors 'none'` silently vanished
     * from every page in the app — and with it the only thing stopping a
     * clickjacking frame over the library's delete button. Caught by curling the
     * built app for the header; nothing else would have.
     *
     * `/embed/:slug` exists to be put in somebody else's page and is the one
     * route that says `*`. What stops a *private* video being embedded is not
     * this header — it is that a cross-site iframe sends no `SameSite=Lax`
     * cookies, so the embed's server render reaches the API as a stranger and
     * the access guard answers accordingly (§14.3).
     */
    `frame-ancestors ${framable ? "*" : "'none'"}`,
    /**
     * **Production only, and leaving it on in development breaks the app.**
     *
     * The directive rewrites every `http:` URL the page requests to `https:`,
     * navigations included — and it makes no exception for `localhost`. Against
     * a dev server listening on `http://localhost:3000` with no TLS, the first
     * client-side navigation after signing in becomes a request to
     * `https://localhost:3000/library` and dies with `ERR_SSL_PROTOCOL_ERROR`,
     * which surfaces as "failed to fetch RSC payload" and a page that will not
     * move. In production every origin involved is already https and this is
     * pure upside, which is why it stays.
     */
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

/** The one route that may be framed. Everything else is `'none'`. */
export function isFramablePath(pathname: string): boolean {
  return pathname === "/embed" || pathname.startsWith("/embed/");
}

/**
 * A fresh nonce per request. `crypto.randomUUID()` because the Edge runtime has
 * Web Crypto and not `node:crypto`, and 122 bits of it is far past the point
 * where guessing is the attack.
 */
export function generateNonce(): string {
  return btoa(crypto.randomUUID());
}
