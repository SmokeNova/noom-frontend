# Noom — web app

Next.js 16 (App Router) frontend for **Noom**, a Loom-style async video messaging app. Record a
screen capture in the browser, get a shareable link, collect timestamped comments.

The API lives in a separate repository (`noom-backend`, NestJS). The full product and architecture
spec is `IMPLEMENTATION_PLAN.md`, one directory up — section numbers referenced here (`§2.4.2`,
`§7.4`, …) point there.

**Status:** screen recording, upload, the library, **playback, sharing, comments and views are all
real**. A recording is buffered to OPFS while it is captured, remuxed in the browser so seeking
works, given a poster frame, and uploaded straight to the storage bucket in 8 MiB parts; the
library reads real videos, thumbnails and quota from the API; and a shared link now opens a real
watch page with a real player, a real comment thread, and a view that gets counted. Transcripts,
chapters and folders are still the only mock left — see the roadmap in the API's README.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev                  # http://localhost:3000
```

The API must be running too (`npm run start:dev` in `noom-backend`, on port 4000). Anything
signed-in is server-rendered against it, so with the API down every protected route errors rather
than degrading — which is the correct behaviour for a session check.

| Command             | Does                                       |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Turbopack dev server on :3000               |
| `npm run build`     | Production build, type-checks every route   |
| `npm run typecheck` | `tsc --noEmit`, without the build           |
| `npm test`          | Vitest — pure logic only, see below         |
| `npx eslint .`      | Lint (Next 16 removed `next lint`)          |

### What the tests cover, and what they deliberately do not

`npm test` runs **pure logic only**: no DOM, no component rendering, no testing-library. That is
not an omission, it is where the value is. The things that actually break in this app are a Base UI
polymorphism mistake, a hydration order, a media-permission deadlock — and those are caught by
driving the real thing in headless Chromium against a live API, which is how every phase here has
been verified. What a browser pass is bad at is pinning arithmetic and branch tables cheaply, so
that is what lives under test: the optimistic reaction reducer, the status→screen mapping that is
the last hop of the access model into the UI, the clock formatters, and the pre-paint theme script
— which is a *string* of JavaScript, so nothing but a test keeps its colour maths in step with the
functions the React side uses.

The Playwright script that does the browser pass is throwaway and lives in a scratch directory;
Playwright is deliberately not a dependency here.

### Environment

Both variables are server-side only — neither is `NEXT_PUBLIC_*`, and `src/lib/env.ts` validates
them with Zod on first use rather than at import time, so a build with no environment (which is
what CI runs) still succeeds.

| Variable              | What it is                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------- |
| `INTERNAL_API_URL`    | Where the NestJS API actually lives. The browser never learns it — see the proxy below       |
| `PROXY_SHARED_SECRET` | Must match the API's value. It rejects anything arriving without it with a 403 (§2.4.4)      |

## How authentication works

Sign-in is **email + password**. No Google, no OAuth of any kind, and — until there is a domain
and a way to send mail — **no "forgot password?" link**, because the reset token could not be
delivered (§7.2.1).

**1. The browser only ever talks to this origin.** `src/app/api/[...path]/route.ts` forwards
`/api/*` to the API server-to-server, stripping the prefix. This is what makes the session cookie
work at all: the two deployments are on `vercel.app` and `onrender.com`, different registrable
domains, so a cookie set directly by the API would be third-party and Safari would drop it.
Forwarding means `Set-Cookie` arrives on a response from the origin the browser actually asked, so
the cookie is host-only and first-party everywhere (§2.4.2).

> Not `next.config` rewrites: rewrites to an external destination drop `Set-Cookie`, so sign-in
> would look like it worked and the session would silently never persist.

**2. The browser posts credentials with `better-auth/react`** (`src/lib/auth/client.ts`), which
targets `/api/auth/*` on this origin. `baseURL` is deliberately not set — the plan's §7.4 says to
pass the relative `'/api/auth'`, and Better Auth 1.6 throws on a relative base URL; omitting it
resolves `window.location.origin` plus the base path, which is the same target.

**3. Reading the session happens on the server.** `src/lib/auth/dal.ts` calls `GET /me` with the
cookie attached, memoized per render with React's `cache()`, and exposes `requireUser()` /
`requireOnboardedUser()`. Protected layouts await those, so the check is one `redirect()` away from
the data rather than something each page remembers to do.

**4. `src/proxy.ts` is an optimisation, not the boundary.** (Next.js 16 renamed Middleware to
Proxy.) It runs on every request including prefetches, so it only looks at whether the session
cookie is *present* — no network call, no validation. It turns signed-out visits to `/library`
around before that route does any work, and bounces signed-in visitors away from `/login`. A
revoked cookie gets past it and is stopped by the layout, one render later, having seen nothing.

**5. Onboarding is remembered.** `POST /me/onboarding` stamps `onboarding_completed_at` on the
user's profile, and `requireOnboardedUser()` redirects to `/onboarding/profile` only while that is
null. It lives in Postgres rather than in a client store, so it survives a new browser — the point
being that a returning user is *not* asked the same three questions after every sign-in.

## Recording → uploaded

The whole pipeline runs in the browser. Video bytes never touch the API — it is asked *may I, and
where*, and answers with presigned URLs the browser writes to directly (§4.2).

```
New recording modal ──► /record ──────────► /record/processing ──► /library/:id
  getDisplayMedia         MediaRecorder        remux + poster          real video
  + mic, mixed            chunks ─► OPFS       ─► multipart upload
```

**1. Chunks stream to OPFS, not to an array** (`lib/recorder/opfs.ts`, §6.5). Holding ~95 MB of
`Blob`s in a tab is a crash risk, and an OPFS file outlives the tab that wrote it — which is what
makes **"Unsaved recording found"** possible when a take is interrupted. Writes are serialised
through one promise chain: `ondataavailable` is not an async context, and concurrent writes to a
single `FileSystemWritableFileStream` interleave into a corrupt file. Chunks are kept in memory
*as well* until the OPFS file closes healthy, because losing a five-minute take to a storage hiccup
is not a trade worth making for tidier memory.

**2. Finalize fixes seeking** (`lib/media/finalize.ts`, §6.6). `MediaRecorder` writes its container
header before it knows the duration, so its output has no duration and no seek index — the scrubber
reads `0:00` or `Infinity`. mediabunny remuxes into a fresh container (`fastStart: 'in-memory'` for
MP4, so `moov` lands at the front), reads the real duration back out, and grabs a poster frame with
`CanvasSink`.

> **A WebM recording stays WebM.** The plan floats remuxing WebM→MP4 "cheaply"; it is not cheap —
> VP9 and H.264 are different codecs, so it is a full transcode, minutes of pegged CPU for a
> container swap. Chrome, Edge and Safari record H.264/MP4 already, so it would only ever run for
> Firefox, whose users can play the WebM they just recorded.

> **Both steps are time-boxed.** A `VideoDecoder` handed a codec the machine cannot actually decode
> does not reject — it never emits a frame, and the promise never settles. Observed for real in
> headless Chromium, where the poster pass sat forever with Save disabled at 0%. Past the ceiling
> finalize carries on with what it has; the raw capture still uploads and still plays.

**3. Upload is multipart, direct to the bucket** (`lib/uploader/multipart.ts`, §8.2). Slices at
exactly 8 MiB, three at a time, three attempts per part with backoff. Three details are load-bearing:

- **The slice must be exactly the length the server signed.** Each part URL carries its
  `Content-Length` *inside the signature*, so a slice one byte off is refused with
  `403 SignatureDoesNotMatch` — an error that looks nothing like the cause. The uploader asserts
  the sizes match before sending, so the mismatch fails locally with a message that says so.
- **XHR, not `fetch`** — `fetch` cannot report upload progress, and for a five-minute recording
  that is the difference between a progress bar and a spinner that lies.
- **`ETag` must be readable** off each response, or completion fails. It is only readable because
  the bucket's CORS policy exposes it; if it ever comes back null, run `npm run storage:setup` in
  the API repo.

Progress is tracked per part and summed rather than accumulated, so a retry cannot push the bar
past 100%. A failure aborts the upload server-side, which releases the reservation and hands the
quota slot straight back rather than waiting an hour for it to expire.

**4. Recording is gated before capture, never after.** The sidebar's New recording button is
disabled when `/me` reports `uploadsEnabled: false` or the quota is spent (`lib/library-summary.ts`,
§2.6.4 step 6). The server enforces all of it again — client checks are UX, server checks are the
control — but discovering a full quota *after* a five-minute take is a genuinely bad experience.

## Watching a shared link

`/v/:slug` is server-rendered, because who may see a video is a question only the API can answer
and the answer decides which of **five screens** renders (§9.4):

| The API says              | The page shows                                                              |
| ------------------------- | --------------------------------------------------------------------------- |
| 200                       | The watch page — player, comments, and a view that gets counted              |
| 401 `auth_required`       | *"This video was shared with specific people"* → sign in, carrying the invite |
| 403 `password_required`   | A password form. Five attempts per 15 minutes, per IP **and** video          |
| 410 `link_expired`        | *"This link has expired"*                                                     |
| 404, or an unknown 403    | `notFound()`                                                                  |

That last row is the one to leave alone. A private video, a restricted one you hold no grant for,
and a slug that never existed all arrive here as the same 404 — because anything more specific
would confirm to a stranger that a slug they guessed is real. The 403 branch reads the machine
`error` code rather than the status for the same reason: a future 403 that is not about a password
must not render a password box.

**Invite links are redeemed server-side, before access is resolved.** `?invite=<token>` is claimed
in the same render that is about to ask "may this person watch", and then stripped from the URL
with a redirect. Claiming it from the client could never have worked for the case it exists for —
the first visit is precisely the visit where the viewer holds no grant, so the page 404s and the
component that would have claimed the token never mounts. The redirect is not cosmetic either: it
takes a live credential out of the address bar before it reaches a screenshot or a pasted link.

**The password gate cannot read what it just earned, and does not need to.** `POST
/watch/:slug/password` sets an httpOnly cookie; `router.refresh()` re-runs the server render with
it attached.

### Comments and views

- **Comments are polled, not pushed** — 15 seconds, TanStack Query, and only while the tab is
  focused (§10.4). A background tab polling forever is exactly the fixed short interval that drains
  the database's compute budget, and nobody is reading it.
- **Reactions are optimistic; everything else refetches.** A reaction is a single tap whose whole
  purpose is to feel instant. A posted comment is not — the server decides where a reply nests and
  what `canEdit` is worth, and a client that guessed would be right until it was not.
- **Comment bodies are rendered as text.** The API stores plain text and nothing here goes near
  `dangerouslySetInnerHTML`; React's default escaping is the whole XSS story for this feature.
- **A view opens on the first `play`, not on mount** — a page somebody opened and never played is
  not a view. Watched time is accumulated from the wall clock while playing rather than from
  `currentTime`, because scrubbing to the end is not watching, and the final flush uses
  `sendBeacon`: a `fetch` issued during `pagehide` is cancelled reliably, not occasionally.

### TanStack Query, added here and not before

It was deliberately absent through Phases 1–3: the library, the video page and the sidebar are
server-rendered, delete is a Server Action, and the upload flow has bespoke retry logic a query
cache would not improve. Comments are different in kind — polled, posted optimistically, reacted to
from two places at once — which is a cache, a refetch policy and an invalidation story, and
hand-rolling those three is how you end up with a bespoke cache with none of the edge cases
handled.

The client is created in `useState`, not at module scope. A module-level client is shared by every
request the server handles, which on a server-rendered page means one user's comments can be served
to the next.

### What is not built here yet

- **Transcripts and chapters are still the shared mock payload** on the owner's page (Phase 7). The
  public watch page shows neither rather than showing a fake transcript of a video it has nothing to
  do with — a placeholder that lies is worse than a panel that is not there.
- **Folders are gone from the sidebar** until Phase 6 builds them for real. Three fake folders
  alongside real videos reads as broken rather than as unbuilt, and `/library/f/:id` had nothing to
  resolve against.

### Routes

| Route                   | Access                                                     |
| ----------------------- | ---------------------------------------------------------- |
| `/`                     | Public — the marketing page                                 |
| `/login`, `/signup`     | Public; a signed-in visitor is redirected to `/library`      |
| `/v/:slug`              | Public — a shared link has to work for someone with no account |
| `/embed/:slug`          | Public, and framed by anyone. See below                     |
| `/onboarding/*`         | Signed in, and only until it is finished                    |
| `/library*`, `/settings`, `/record*` | Signed in **and** onboarded                  |

**`/embed/:slug` is the only route that may be framed.** `next.config.ts` sends
`frame-ancestors *` there and `'none'` everywhere else — the second half being the one that
matters, since without it the sign-in page and the library are frameable by anything, which is the
setup for a clickjacking attack on a "delete" button.

What stops a private video being embedded is **not** that header. It is that a cross-site iframe
sends no `SameSite=Lax` cookies, so the embed's server render reaches the API with no session and
no password cookie, and the access guard answers exactly as it would for a stranger. The one video
that survives that is an unprotected `link` video — precisely the set §14.3 says may be embedded.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4 (CSS-first `@theme`, no `tailwind.config.*`) |
| Components | shadcn/ui on **`@base-ui/react`** (not Radix — see `AGENTS.md`) |
| Forms | react-hook-form + Zod via `standardSchemaResolver` |
| Auth client | `better-auth/react` |
| Server state | **TanStack Query** — comments, reactions, analytics (added at Phase 5) |
| Client state | Zustand |
| Media | **mediabunny** — remux, duration, poster frame, all in the browser |
| Theming | `next-themes` plus a custom CSS-variable primary-colour system |

`fix-webm-duration` is gone. It patched only the duration and never added a seek index, which the
plan called a stopgap; mediabunny does the whole job.

## Codebase map

`graphify-out/` holds a generated knowledge graph of this repo ([graphify](https://graphify.com/)) —
`GRAPH_REPORT.md` for a human-readable architecture overview, `graph.json` for the queryable graph.
It's committed so it's available on clone, and a git hook (`.husky/post-commit`) rebuilds it in the
background after every commit — no manual regeneration needed. Claude Code is instructed (see
`CLAUDE.md` / `AGENTS.md`) to query it instead of grepping the repo for architecture questions. To
rebuild by hand: `graphify update .` (requires `uv tool install graphifyy` — no API key, AST-only).

## Conventions

Beyond `AGENTS.md`'s rule that every control comes from `src/components/ui/`:

- **A vertical `<Separator>` needs a height from the caller** — `className="h-5.5"`. The primitive
  centres it and sets no default, because a `data-vertical:h-full` default is one a caller's `h-*`
  cannot override: tailwind-merge keys a variant-prefixed utility separately, so both survive and
  the variant wins, collapsing the rule to nothing against an auto-height parent.
- **`type="password"` on `<TextField>` gets a reveal toggle automatically**, via `PasswordInput`.
  Use `PasswordInput` directly for a bare password field with no label (the watch gate, the share
  sheet) rather than an `<Input type="password">`.
- **Active states use `bg-primary`, never `bg-foreground`.** The Settings page lets the user change
  the primary colour; anything hard-coded to black/white silently opts out of it.
- **Override `hover:` whenever you override `bg-`** on a `<Button>`, or the variant's hover colour
  repaints your active state the moment the pointer lands on it.

**Branches:** `<type>/<short-kebab-case-description>` (`feat/`, `fix/`, `chore/`, …), enforced by a
`pre-commit` hook. **Commits:** Conventional Commits, enforced by commitlint. A `PR Build Check`
workflow runs `npm ci && npm run build` on every PR into `main`.

## Deployment

Vercel. Set `INTERNAL_API_URL` to the deployed API's origin and `PROXY_SHARED_SECRET` to the same
value the API holds. The API's `PUBLIC_ORIGIN` must point back at this deployment, or Better Auth
rejects the request as a cross-origin one.
