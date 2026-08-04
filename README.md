# Noom — web app

Next.js 16 (App Router) frontend for **Noom**, a Loom-style async video messaging app. Record a
screen capture in the browser, get a shareable link, collect timestamped comments.

The API lives in a separate repository (`noom-backend`, NestJS). The full product and architecture
spec is `IMPLEMENTATION_PLAN.md`, one directory up — section numbers referenced here (`§2.4.2`,
`§7.4`, …) point there.

**Status:** screen recording, **upload and the library are real**. A recording is buffered to OPFS
while it is captured, remuxed in the browser so seeking works, given a poster frame, and uploaded
straight to the storage bucket in 8 MiB parts; the library then reads real videos, thumbnails and
quota from the API. Playback, sharing, comments and transcripts are still mock — see the roadmap in
the API's README.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run dev                  # http://localhost:3000
```

The API must be running too (`npm run start:dev` in `noom-backend`, on port 4000). Anything
signed-in is server-rendered against it, so with the API down every protected route errors rather
than degrading — which is the correct behaviour for a session check.

| Command       | Does                                       |
| ------------- | ------------------------------------------ |
| `npm run dev` | Turbopack dev server on :3000              |
| `npm run build` | Production build, type-checks every route |
| `npx eslint .` | Lint (Next 16 removed `next lint`)        |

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

### What is not built here yet

- **Playback is still a mock player** (Phase 3). The owner page shows real metadata and a real
  thumbnail; the transcript, chapters and comments panels are still the shared mock payload
  (Phases 5 and 7).
- **Folders are gone from the sidebar** until Phase 6 builds them for real. Three fake folders
  alongside real videos reads as broken rather than as unbuilt, and `/library/f/:id` had nothing to
  resolve against.

### Routes

| Route                   | Access                                                     |
| ----------------------- | ---------------------------------------------------------- |
| `/`                     | Public — the marketing page                                 |
| `/login`, `/signup`     | Public; a signed-in visitor is redirected to `/library`      |
| `/v/:slug`              | Public — a shared link has to work for someone with no account |
| `/onboarding/*`         | Signed in, and only until it is finished                    |
| `/library*`, `/settings`, `/record*` | Signed in **and** onboarded                  |

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4 (CSS-first `@theme`, no `tailwind.config.*`) |
| Components | shadcn/ui on **`@base-ui/react`** (not Radix — see `AGENTS.md`) |
| Forms | react-hook-form + Zod via `standardSchemaResolver` |
| Auth client | `better-auth/react` |
| Client state | Zustand |
| Media | **mediabunny** — remux, duration, poster frame, all in the browser |
| Theming | `next-themes` plus a custom CSS-variable primary-colour system |

TanStack Query is still not installed. The library is server-rendered and the upload flow is one
long imperative sequence with its own progress state, so there is still no client cache to manage.
It earns its place when a route needs to refetch a list in the browser.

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

**Branches:** `<type>/<short-kebab-case-description>` (`feat/`, `fix/`, `chore/`, …), enforced by a
`pre-commit` hook. **Commits:** Conventional Commits, enforced by commitlint. A `PR Build Check`
workflow runs `npm ci && npm run build` on every PR into `main`.

## Deployment

Vercel. Set `INTERNAL_API_URL` to the deployed API's origin and `PROXY_SHARED_SECRET` to the same
value the API holds. The API's `PUBLIC_ORIGIN` must point back at this deployment, or Better Auth
rejects the request as a cross-origin one.
