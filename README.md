# Noom — web app

Next.js 16 (App Router) frontend for **Noom**, a Loom-style async video messaging app. Record a
screen capture in the browser, get a shareable link, collect timestamped comments.

The API lives in a separate repository (`noom-backend`, NestJS). The full product and architecture
spec is `IMPLEMENTATION_PLAN.md`, one directory up — section numbers referenced here (`§2.4.2`,
`§7.4`, …) point there.

**Status: Phases 0–8 complete.** Nothing in this app is a mock. A recording is buffered to OPFS
while it is captured, remuxed in the browser so seeking works, given a poster frame, and uploaded
straight to the storage bucket in 8 MiB parts; the library reads real videos, thumbnails and quota
from the API, and sorts, searches and pages **server-side** inside a real **folder tree**; a shared
link opens a real watch page with a real player, a real comment thread, and a view that gets
counted; **transcripts, chapters, summaries and suggested titles are real** — the browser extracts
the recording's audio and the API hands it to Gemini; and, as of the hardening pass, **a failed
request no longer replaces the page with a crash** — see [Error handling](#error-handling-and-the-crash-that-was-not-obvious).
`src/lib/mock-data.ts` is deleted.

> **The AI provider is Gemini, called from the API — not Puter.js in this browser.**
> `IMPLEMENTATION_PLAN.md` §12 specified Puter.js, which was reversed on 2026-08-05. There is no
> Puter script tag, no second sign-in, and no "connect your AI account" step; see
> [Transcripts](#transcripts-chapters-and-summaries).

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
the last hop of the access model into the UI, the clock formatters, the pre-paint theme script
— which is a *string* of JavaScript, so nothing but a test keeps its colour maths in step with the
functions the React side uses — the transcript error table (which failure codes are permanent and
therefore get no retry button), the library summary's folder and quota arithmetic, and the local
date parsing behind the share sheet's expiry picker (`new Date("2026-08-05")` is UTC midnight,
which is the 4th for anyone west of Greenwich — a bug that never reproduces for whoever wrote it),
and the **Content Security Policy**, which belongs here for a reason the others do not share: a
header is the one kind of code that regresses in complete silence, and this one already did once —
twice now, counting the `upgrade-insecure-requests` directive that only a browser could have caught.
84 tests.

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

**Download asks the API for a second URL rather than reusing the player's.** `<a href={playbackUrl}
download>` looks right and does not work: the `download` attribute is ignored cross-origin, so the
button navigated the viewer to the Backblaze host with their video playing and a bucket URL in the
address bar. Saving requires `Content-Disposition: attachment` on the response, which has to be
signed — so the button calls `GET /watch/:slug/download` and assigns `window.location`. Assigning
rather than opening a tab: the response is an attachment, so the browser saves it and never leaves
the page, where a new tab would flash open and a popup blocker could eat it.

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

## Folders and the library

The sidebar tree is real (`components/app-shell/folder-tree.tsx`), and so is everything the library
controls do — filtering, sorting, searching and paging all happen in Postgres now, not over an
array in the browser. `filterVideos` is gone from `lib/library-filters.ts`; what is left is the
list of sort options and the arithmetic the summary needs.

**`/library/folders` is the management view, and the tree is the navigation one.** Two surfaces
because they answer two questions. The rail answers *take me to that folder* and is the right shape
for three of them; at twenty it is a postage stamp with a nested list in it, which is why the page
exists. It is a **flat, searchable grid rather than a second tree** — deliberately, since the one
thing a tree cannot do is show a subfolder without its parent expanded, which is exactly what
searching for a name has to do. Each card names its parent instead of implying it with an indent.
Both surfaces write through the same `FolderDialog`, so `folder_name_taken` becomes a sentence in
one place. The sidebar's "Folders" heading is the link to it.

**The rail scrolls in exactly one place: the folder list.** It used to be one `overflow-y-auto`
over the nav *and* the tree, wearing `scrollbar-none` — so four folders were enough to put "All
videos" behind an invisible scrollbar. The nav is four fixed rows and the tree is the only thing
that grows, so the nav and the "Folders" header are `flex-none` and the list underneath them takes
`min-h-0 flex-1` and scrolls inside it. The bar is `scrollbar-thin` and visible: a hidden scrollbar
on a list that clips is indistinguishable from a list that ends.

**A folder is a route; everything else is a query string.** `/library/f/:id` is a place you can
link someone to, bookmark, or reach with the back button, and `/library?folderId=root` is the
"Unsorted" view — a value rather than an absence, because absent already means *every* folder.
Search, sort and the "has transcript" pill live in `?q=`, `?sort=` and `?hasTranscript=`, which is
the right shape for state that is a temporary lens over a place rather than a place of its own.
A folder id that is not in the caller's tree is a `notFound()`, not an empty list.

**Moving a video is a menu, not a drag.** `components/video/move-to-folder.tsx` issues the same
`PATCH /videos/:id { folderId }` a drag would, and does it from a control that works with a
keyboard, on a touch screen, and inside a list that scrolls — which drag-and-drop over a virtual
grid does not, without a keyboard alternative that is the menu anyway.

**Filing happens at save time, not after it.** The destination picker beside the title on
`/record/processing` sends `folderId` with `POST /videos`, so a recording is *created* in its
folder rather than moved into it a request later — no second round trip, and no window in which a
take the user filed into "Client work" is sitting in Unsorted. The tree comes from `/record`'s
layout via `RecordingFoldersProvider`, alongside the transcript preference and for the same reason:
that layout already reads the session, and the page below it is a Client Component outside the app
shell. The picker is hidden for an account with no folders, since its only option would be
"Unsorted".

**Search is debounced by adjusting state during render, not in an effect.** 350 ms, and the draft
value resets when the committed query changes underneath it. The `useEffect` version of this trips
`react-hooks/set-state-in-effect` and costs a second render pass for the same result.

**The sidebar treats its own failure as cosmetic.** `getMyFolders()` answers with an empty tree
rather than throwing, because the folder list is chrome around the page — a folder read that fails
should not take the library down with it.

## Transcripts, chapters and summaries

```
recording ──► extractAudio() ──► POST /api/videos/:id/transcript ──► 202
   in-tab       mediabunny            ~1.2 MB of Ogg/Opus            poll GET /videos/:id
                                                                     until it settles
```

**The browser extracts the audio; the server calls the model.** `lib/media/extract-audio.ts` runs
a mediabunny `Conversion` with the video track discarded and the audio re-encoded to 32 kbps mono
16 kHz Opus — ~1.2 MB for a five-minute take that is ~95 MB as video. That is the only reason a
media body may be POSTed to the API at all (its 4 MB cap is Vercel's 4.5 MB request-body ceiling,
minus room for headers). The API key is never here; there is nothing in this repo that could leak
it.

**Generation is asynchronous and the UI is honest about it.** The POST answers 202, and
`lib/transcripts/use-transcript.ts` polls at 5 s **only while the status is `generating`** — a
finished or failed transcript stops the timer rather than settling into a permanent background
poll.

**Failures are not all the same, so the panel does not treat them as such.** `no_audio`,
`no_speech` and `too_large` are permanent and get no "Try again" button, because retrying a
recording with nothing to hear produces the same answer and spends a request from a daily budget.
`provider_error`, `timed_out` and the rest are transient and do offer one
(`lib/transcripts/transcript-status.ts` is the whole table, and is under test).

**Transcribing after the fact costs a re-download, and the panel says so.** The tab that made the
recording still has the bytes; a tab that opens the video a week later does not, so "Generate
transcript" there fetches the video back from the bucket first. Saying that out loud is cheaper
than a progress bar that appears to stall.

**Three AI states, not two.** `aiEnabled` comes from `/me` and describes the *deployment* — if the
API has no Gemini key, the transcript panel, the settings section and the onboarding question are
not rendered at all, rather than rendered and disabled. `profile.transcriptsEnabled` is the
*user's* preference, asked as the last onboarding step and changeable in Settings; it decides
whether a save automatically requests a transcript. And a request for one transcript is neither —
a user with the preference off can still transcribe a single recording by hand.

**A failed transcript never fails a save.** `requestTranscript()` in
`lib/recorder/use-recording-upload.ts` runs after the upload has completed and swallows its own
errors. The recording is in the library either way; a transcript that did not happen is a panel
with a button in it, not a lost take.

**The suggested title is a suggestion.** `components/video/suggested-title.tsx` offers it in a
banner with "Use it" and a dismiss, and both clear it server-side. Renaming someone's recording
because a model had an opinion is not a feature.

## The Account card

Settings → Account is the one card on that page whose values live on the server, so it is the only
one that can fail — which is why it has a Save button where the theme controls save as you type. A
name is a field somebody is *in the middle of* typing; committing every keystroke would write "M",
"Ma", "May" and then race the last two.

**The email field is disabled and stays that way.** Changing an address is a verification flow, and
with no domain there is no way to send the message that proves the new one belongs to whoever typed
it (§7.2.1). Accepting the change without it would let anyone rewrite their account to somebody
else's address. It is shown read-only rather than hidden because the address is a fact about the
account and people look for it here.

**The picture is cropped and re-encoded in the browser, and that is the feature.** A profile picture
arrives as a 4000 × 3000 phone photo and is rendered as a 30-pixel circle. `lib/media/prepare-avatar.ts`
decodes it with `createImageBitmap({ imageOrientation: "from-image" })` — which is what stops a
portrait photo arriving on its side, the most common way avatar uploads look broken — centre-crops
the largest square it contains, and re-encodes to a 512 px JPEG. What leaves the tab is ~60 KB with
no EXIF, so the storage budget, the GPS coordinates in a phone photo and the cropping question are
all gone before the upload starts. The white fill under the draw is not cosmetic: JPEG has no
alpha, so a transparent PNG would otherwise composite onto black.

From there it is the recording pipeline in miniature: the API is asked *may I, and where*, answers
with a presigned PUT whose `Content-Length` is **signed**, the browser writes straight to the
bucket, and a second call adopts the object once `HeadObject` has seen it. Bytes never touch the
API. The old picture is deleted server-side, so "one per user" is true of the bucket and not just
of the row.

The avatar shows in the sidebar and on the watch page's owner line — which is what "this is what
viewers see on every video you share" on the card refers to. Both fall back to initials, because a
presigned URL expires and an image can fail to load.

### Routes

| Route                   | Access                                                     |
| ----------------------- | ---------------------------------------------------------- |
| `/`                     | Public — the marketing page                                 |
| `/login`, `/signup`     | Public; a signed-in visitor is redirected to `/library`      |
| `/v/:slug`              | Public — a shared link has to work for someone with no account |
| `/embed/:slug`          | Public, and framed by anyone. See below                     |
| `/onboarding/*`         | Signed in, and only until it is finished                    |
| `/library`, `/library/folders`, `/library/f/:folderId`, `/library/:videoId`, `/settings`, `/record*` | Signed in **and** onboarded |

`/library/folders` is a static segment beside the dynamic `[videoId]`, which Next matches first —
and there is nothing to disambiguate besides, since a video id is a uuid.

**`/embed/:slug` is the only route that may be framed.** `lib/security/csp.ts` sends
`frame-ancestors *` there and `'none'` everywhere else — the second half being the one that
matters, since without it the sign-in page and the library are frameable by anything, which is the
setup for a clickjacking attack on a "delete" button. It lived in `next.config.ts` until the CSP
arrived; see [Security headers](#security-headers) for why it could not stay.

What stops a private video being embedded is **not** that header. It is that a cross-site iframe
sends no `SameSite=Lax` cookies, so the embed's server render reaches the API with no session and
no password cookie, and the access guard answers exactly as it would for a stranger. The one video
that survives that is an unprotected `link` video — precisely the set §14.3 says may be embedded.

## Error handling, and the crash that was not obvious

Until the hardening pass there was no `error.tsx`, `global-error.tsx` or
`not-found.tsx` anywhere in `src/app/`. A dropped connection during a server render threw out of
the layout, React unwound to the root, and the page was replaced by a crash — the dev overlay
locally, a bare "Application error" in production.

**The subtle part is which file fixes it.** `error.tsx` wraps a segment's pages and nested layouts;
it does **not** wrap the `layout.tsx` beside it. Every protected route's layout awaits
`requireOnboardedUser()` → `getMe()`, so an `(app)/error.tsx` could never have caught the one
failure that actually took the app down. The boundary that does is `app/error.tsx`, one segment up.

| File | Catches | Renders |
| --- | --- | --- |
| `app/global-error.tsx` | The root layout itself | Its own `<html>`, no app CSS — inline styles and `prefers-color-scheme`, because the layout that installs the theme is what failed |
| `app/error.tsx` | Anything below the root layout, including `(app)/layout.tsx` | A full-page `StatusScreen` with retry |
| `(app)/error.tsx` | A page inside a shell that is still standing | An `InlineError` panel — the sidebar, the quota meter and New recording keep working |
| `v/[slug]/error.tsx` | The public watch page | Copy for somebody with no account who was sent a link |
| `app/not-found.tsx`, `v/[slug]/not-found.tsx` | `notFound()`, and every unmatched URL | See below |

**The boundaries do not claim to know what broke, because they cannot.** Next.js replaces a Server
Component's error message with a generic one plus a digest in production, deliberately — so
`error.message` carries nothing to branch on. What *is* knowable client-side is
`navigator.onLine`, and that happens to separate the two cases a person can act on: reconnect, or
wait. It is only ever used to add a line, never to decide the page, because `navigator.onLine`
means "there is a network interface" and not "the internet works".

`apiFetch` now converts a dropped socket and a timeout into an `ApiError` with `failure: "offline"`
or `"timeout"`. That is for the server log and for callers that branch, not for the boundary.

> **A server-render failure still answers 500, and the recovery UI renders on the client.** That is
> App Router behaviour, not a gap: an error boundary is a Client Component, so when SSR itself
> fails Next serves an `id="__next_error__"` shell plus the flight payload and React renders the
> boundary during hydration. Verified by pointing the built app at a dead API with a session cookie
> in hand — the response is a 500 whose payload wires `error` to the chunk containing
> `app/error.tsx`, where it used to wire it to Next's default. The status code staying 500 is
> correct; what changed is what a person sees a beat later.

**Two reads are deliberately tolerant, and one deliberately is not.** The `(app)` layout's folder
tree and library counts answer empty rather than throwing — a sidebar is chrome, and a flaky call
used to take `/settings` down with it. `requireOnboardedUser()` still throws: there is no safe
default for who is signed in, and rendering the app as nobody would show an empty library to
somebody with ten recordings in it.

**Toasts are for the third case.** A boundary is for a page that could not be built, `InlineError`
for a region that could not, and `lib/toast.ts` for an action that failed while the page stayed
correct. `move-to-folder.tsx` had no `catch` at all — invisible, because an error thrown in an
event handler reaches no error boundary — so a failed move simply un-pressed the button.

### The 404s

`app/not-found.tsx` handles every unmatched URL as well as `notFound()`. It renders inside the root
layout, so unlike Next's built-in page it follows the dark theme and the primary colour chosen in
Settings — and it is `async`, because the only thing that makes a dead end not one is a way out the
person can use: their library if they are signed in, the marketing page if they are not.

`v/[slug]/not-found.tsx` is **deliberately vague about why**, and that is the feature. A private
video, a restricted one you hold no grant for, and a slug that never existed are one byte-identical
404 in the API precisely so a watch URL cannot be used to enumerate real recordings (§9.4). Copy
that named the reason would hand back exactly what the API refuses to say. It lists the
possibilities, commits to none, and — for the one mistake this page can genuinely help with — says
which account you are currently signed in as, next to a real sign-out.

Both share `components/status/status-screen.tsx`, whose illustration is CSS rather than an image: a
PNG would be one theme's and one accent colour's, and another request on a page that exists because
a request failed.

## Security headers

`proxy.ts` mints a fresh nonce per request and sends a full CSP with `script-src 'self'
'nonce-…' 'strict-dynamic' 'wasm-unsafe-eval'`. `strict-dynamic` discards the host allow-list
entirely, so an injected `<script src="/anything.js">` is blocked as firmly as an inline one.
`lib/security/csp.ts` is the whole policy and explains every relaxation; two are load-bearing:

- **`wasm-unsafe-eval` is required, not defensive.** mediabunny decodes and remuxes with
  WebAssembly, so without it recording stops working. It is not `unsafe-eval`.
- **`img-src`/`media-src`/`connect-src` allow any `https:` origin.** Playback, thumbnails and
  avatars are presigned URLs on a bucket whose hostname this app is never told — it is the API's
  `S3_ENDPOINT`. Pinning it would mean a `NEXT_PUBLIC_MEDIA_ORIGIN` that is wrong the day somebody
  changes provider, and the symptom would be a library with no thumbnails and no explanation.

**Both inline scripts are handed the nonce by hand.** Next stamps its own script tags by parsing
the CSP off the request, but not a `<script>` we wrote — so the pre-paint theme script takes
`nonce={…}` and `<ThemeProvider>` takes `nonce`. Miss either and the blocked script restores the
exact flash it exists to prevent. Verified against the built app: 31 script tags, all nonced.

Both of those scripts also carry `suppressHydrationWarning`, and it is not optional. **A CSP nonce
is hidden by the browser**: once a document has a policy the `nonce` content attribute is blanked
to `""` and the value survives only on the `.nonce` IDL property, so a page cannot be made to leak
its own nonce through an attribute selector. React hydrates by comparing attributes, reads `""`
where it rendered the nonce, and reports a mismatch on *every* page load. Nothing is wrong and
nothing re-renders its way out of it.

> **`upgrade-insecure-requests` is production-only, and leaving it on in development breaks the
> app.** It rewrites every `http:` URL the page requests to `https:` — navigations included — and
> makes no exception for `localhost`. Against a dev server with no TLS the first client-side
> navigation after signing in becomes `https://localhost:3000/library` and dies with
> `ERR_SSL_PROTOCOL_ERROR`, which surfaces as "failed to fetch RSC payload" and a page that will
> not move while the sign-in itself succeeded. `csp.spec.ts` pins both directions.

> **Framing moved out of `next.config.ts`, and it had to.** A `Content-Security-Policy` set on the
> proxy's response *replaces* the one `headers()` configured rather than being combined with it, so
> `frame-ancestors 'none'` silently vanished from every page the moment the proxy started sending a
> policy at all — taking with it the only thing stopping a clickjacking frame over a delete button.
> `csp.spec.ts` pins it, because a header regresses with no symptom.

The proxy also sends `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`
(a watch URL *is* a credential — §9.1 — so a full path in a `Referer` would hand out access) and a
`Permissions-Policy` that keeps `display-capture` and `microphone` and denies the rest, `camera=()`
included: camera capture was removed by product decision, so a request for it is a bug or worse.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4 (CSS-first `@theme`, no `tailwind.config.*`) |
| Components | shadcn/ui on **`@base-ui/react`** (not Radix — see `AGENTS.md`); `react-day-picker` behind `DatePicker` |
| Forms | react-hook-form + Zod via `standardSchemaResolver` |
| Auth client | `better-auth/react` |
| Server state | **TanStack Query** — comments, reactions, analytics (added at Phase 5) |
| Client state | Zustand |
| Media | **mediabunny** — remux, duration, poster frame and audio extraction, all in the browser |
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
- **Dates use `<DatePicker>`, never `<input type="date">`.** The native control is the one form
  element a browser refuses to theme — its text, its picker and its calendar glyph all come from
  the platform, so it ignored the custom primary colour and, in some browsers, dark mode. The
  replacement is shadcn's `Calendar` (react-day-picker) in a `Popover`, built out of the same
  `Button` as everything else. It speaks `yyyy-mm-dd` strings, parsed as **local** dates via
  `parseLocalDate`.
- **Counts go through `plural()`** from `@/lib/format`, never an inline ternary. The ternary is the
  version that shipped "1 videos" and "1 viewers"; a function is one an author can only get wrong
  by not using it.
- **Everything that can grow inside a dialog goes in a `<DialogBody>`.** A rounded box draws its
  scrollbar in the padding box — the corner the radius cut away — so scrolling the popup itself puts
  the bar outside the sheet; `DialogContent` therefore clips (`overflow-hidden`, and a
  `max-h-[calc(100dvh-2rem)]` it now carries by default) and the scroll happens one level in.
  The class that makes that work is **`min-h-0`** on the inner element, and it is why `DialogBody`
  exists as a component rather than as this bullet: a flex or grid item's `min-height` defaults to
  *at least as tall as my content*, so without it `overflow-y-auto` has nothing to scroll and the
  dialog simply clips. That shipped — the share sheet had the inner div and still cut off, which
  looks like a styling accident and is not.

  `DialogBody` also carries **`overflow-x-hidden`**, and that is the other half of `overflow-y-auto`
  rather than belt and braces: CSS computes `overflow-x: visible` to `auto` the moment the other
  axis is not `visible`, so asking for vertical scrolling alone silently opts a dialog into
  *horizontal* scrolling too. The New recording dialog grew a scrollbar along its bottom edge that
  way, and what was overflowing was not content — it was the four 1px, `position: fixed`,
  `margin: -1px` form-participation inputs Base UI renders inside each `Select` and `Switch`. Eleven
  pixels of nothing, one full-width scrollbar. A body that genuinely needs sideways scrolling puts
  its own `overflow-x-auto` container inside.

  `pb-px` is the vertical half of the same problem. Every `Button` presses in with
  `active:translate-y-px`, and **a transform on the last element in a scroll container extends that
  container's scrollable overflow by the distance it moved** — so holding the mouse on a dialog's
  Save button made `scrollHeight` 1px taller than `clientHeight`, and `overflow-y-auto` answered
  with a full-height scrollbar on a dialog that had nothing to scroll. One pixel of bottom padding
  gives the press somewhere to go. The sidebar's folder list carries it for the same reason.
- **A fixed height in a variant-prefixed class cannot be overridden, so use `min-h-*`.**
  `TabsList` had `group-data-horizontal/tabs:h-8`; the video page asked for `h-9` pills in a `py-3`
  list, needed 60px, was given 32, and the row read as squashed — and its `h-auto` was silently
  ignored, because tailwind-merge drops an earlier `h-*` for a later one but cannot drop a
  `group-data-…:h-8` for a plain `h-auto`. Same trap as `sm:max-w-sm` on `DialogContent`. A
  minimum keeps the compact default and lets content decide when it needs more.
- **Indeterminate waits use `<Spinner>` / `<LoadingScreen>` from `@/components/ui/spinner`**, never
  a bare `Loader2` and `animate-spin`. There were four of those, in four sizes and three colours,
  and none of them followed the primary colour Settings lets a user pick. The shared one is a ring
  around a pulsing dot — the same dot as the record button and the recording banner — built from
  `--primary` and the app's own `animate-noom-spin` keyframes, so everything on screen turns at one
  rate. **Prefer a skeleton where there is geometry to mirror**: the `loading.tsx` files copy each
  page's layout so nothing moves when the content lands, and a spinner in their place would reflow
  the page on arrival, which reads as slower than the wait it replaced.
- **A scrollable panel gets `scrollbar-thin`.** The utility sets `scrollbar-width`/`scrollbar-color`
  *and* the `::-webkit-scrollbar` pseudo-elements, because the two engines understand different
  halves of the problem, and both read `--scrollbar-thumb` — a token of its own rather than
  `--border`, since a thumb the colour of the panel edges beside it is one nobody can see.
- **Toasts come from `@/lib/toast`, never `toast.add` directly.** `toastError` never
  auto-dismisses (a failure that vanishes while somebody is looking elsewhere is one they never
  learn about) and `messageOf` is the only thing allowed to decide whether a thrown value's text is
  safe to show — the API's `message` is written for people, a `TypeError` from a dead socket is not.
- **"Encountered a script tag while rendering React component" is a symptom, not a bug.** React
  only says it when a `<script>` is *mounted* on the client, which for the root layout's pre-paint
  theme script happens exactly when a Server Component throws and Next re-renders the tree in the
  browser. Chase whatever threw; the warning goes with it. See the comment in `app/layout.tsx`.
- **`npx shadcn add` will overwrite `button.tsx` without asking.** Several primitives depend on it,
  and the CLI installs its own copy — which drops this project's `cursor-pointer`, its pill radius,
  its `xl`/`icon-*` sizes and the soft `destructive` variant, and quietly restyles every control in
  the app. Check `git diff` after any `add` and revert that file.

**Branches:** `<type>/<short-kebab-case-description>` (`feat/`, `fix/`, `chore/`, …), enforced by a
`pre-commit` hook. **Commits:** Conventional Commits, enforced by commitlint. A `PR Build Check`
workflow runs `npm ci && npm run build` on every PR into `main`.

## Deployment

Vercel. Set `INTERNAL_API_URL` to the deployed API's origin and `PROXY_SHARED_SECRET` to the same
value the API holds. The API's `PUBLIC_ORIGIN` must point back at this deployment, or Better Auth
rejects the request as a cross-origin one.
