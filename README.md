# Noom — web app

Next.js 16 (App Router) frontend for **Noom**, a Loom-style async video messaging app. Record a
screen capture in the browser, get a shareable link, collect timestamped comments.

The API lives in a separate repository (`noom-backend`, NestJS). The full product and architecture
spec is `IMPLEMENTATION_PLAN.md`, one directory up — section numbers referenced here (`§2.4.2`,
`§7.4`, …) point there.

**Status:** the UI is complete on mock data, screen recording works for real, and **sign-up,
sign-in and route protection are wired to the API**. Upload, playback, sharing and comments are
still mock — see the roadmap in the API's README.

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
| Theming | `next-themes` plus a custom CSS-variable primary-colour system |

TanStack Query is still not installed. It earns its place when routes start fetching lists from the
API; the session is server-rendered and the auth forms are three fields, so adding it now would be
ceremony.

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
