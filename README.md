# Noom frontend

The Next.js frontend for Noom, a focused Loom-style portfolio project. It records a screen, tab,
or window in the browser, uploads directly to object storage through signed URLs, and presents a
small recording library with AI transcripts, chapters, analytics, and simple link sharing.

This is intentionally not a SaaS dashboard. The product has two recording access states:

- `private` — only the owner can open the recording;
- `link` — anyone holding the unlisted URL can watch it.

Folders, comments, email-specific grants, recording passwords, expiring links, and user-selectable
brand colours are deliberately outside the product scope.

## Product surfaces

- A public landing page with a Library preview, light/dark themes, and the app header's responsive
  horizontal spacing.
- A compact persistent header with Library, light/dark mode, and account settings.
- A searchable and sortable Library with a focused grid layout and visibility filters.
- Browser recording for a full screen, window, or browser tab, with optional microphone and
  system audio.
- An owner recording page with Media Chrome playback controls, transcript, chapters, title suggestion,
  and analytics. A native video element remains the media engine underneath those controls.
- A public watch page for recordings shared by link.
- Onboarding for default visibility, plus an automatic-transcript step only when AI is available.
- Settings for account details, avatar, light/dark mode, microphone default, default visibility,
  and automatic transcripts.

## Architecture

The browser talks only to same-origin `/api/*` URLs. The catch-all route handler forwards those
requests to the NestJS API using `INTERNAL_API_URL` and `PROXY_SHARED_SECRET`. This keeps the API
host private, avoids CORS in the browser, and makes the authentication cookie first-party.

Server Components perform authenticated reads for the library, owner pages, settings, and access
gates. Client Components own interactive state such as the recorder, player, dialogs, transcript
polling, and optimistic preference updates.

Large video bytes do not pass through Next.js or NestJS. The frontend:

1. creates the video row;
2. asks the API for multipart signed URLs;
3. uploads parts directly to object storage;
4. commits the upload through the API;
5. optionally extracts audio locally and submits only that smaller audio blob for transcription.

The canonical Noom blue is centralized as `--brand-primary` in `src/app/globals.css`. Components
consume semantic CSS variables, so the brand colour can be changed later without rewriting
component styles. Light and dark themes remain supported through `next-themes`.

## Errors and user feedback

Sentry is optional and production-only. Browser, Node, and edge runtimes share the same privacy
scrubber: request bodies, cookies, authorization headers, emails, recording copy, transcript text,
signed URLs, and storage keys are removed before an event is sent. Session Replay is not enabled.
Performance tracing defaults to a 5% sample.

Set `NEXT_PUBLIC_SENTRY_DSN` to collect browser errors and optionally `SENTRY_DSN` as the server
override. Production source maps require `SENTRY_ORG`, `SENTRY_PROJECT`, and the server-only
`SENTRY_AUTH_TOKEN` during the build; builds without that token do not emit or upload them.

User feedback goes through `src/lib/toast.ts`. Error notifications remain until dismissed;
warnings, information, and success confirmations expire. Forms and page regions keep inline errors
so a toast never duplicates the message already beside the control that needs attention.

## Routes

| Route                     | Purpose                                     |
| ------------------------- | ------------------------------------------- |
| `/`                       | Public product page                         |
| `/login`, `/signup`       | Account authentication                      |
| `/onboarding/workspace`   | Default private/link choice                 |
| `/onboarding/transcripts` | Automatic transcript choice                 |
| `/library`                | Recording library                           |
| `/library/:videoId`       | Owner playback, AI, sharing, and analytics  |
| `/settings`               | Account, appearance, and recording defaults |
| `/record/processing`      | Finalize and upload a completed capture     |
| `/v/:slug`                | Public-by-link watch page                   |
| `/maintenance`            | Branded emergency-maintenance status        |

Private, deleted, and unknown public links intentionally return the same not-found experience. A
viewer should not be able to use response details to discover whether a private slug exists.

## Local development

Requirements:

- Node.js 20 or newer;
- the Noom backend running locally on port 4000 by default.

Install and configure:

```bash
npm ci
cp .env.example .env.local
```

Set:

```dotenv
INTERNAL_API_URL=http://localhost:4000
PROXY_SHARED_SECRET=<the same value used by the backend>
```

Then run:

```bash
npm run dev
```

The frontend is available at `http://localhost:3000`.

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

The app uses Vitest for pure logic and security-policy tests. A production build also validates
Next.js route types, Server/Client Component boundaries, and the complete TypeScript graph.

## Production release on Vercel

Import this repository as a Next.js project, use the `main` branch, and set the production
environment variables `INTERNAL_API_URL` (the Render HTTPS origin), `PROXY_SHARED_SECRET`
(identical to Render), and `SITE_URL` (the final HTTPS frontend origin). Keep the API URL and
proxy secret server-side. The package pins Vercel to Node 22; check that the project's Node.js
setting also shows 22.x. Add and verify the custom domain in Vercel, then create the DNS record
Vercel requests at the domain registrar. Set the backend's `PUBLIC_ORIGIN` and Backblaze CORS
to that exact frontend origin, with no trailing path.

The home page is the only sitemap entry. `robots.txt` excludes account, app, API, and unlisted
watch routes; authenticated and onboarding pages also emit `noindex`. Verify metadata and social
previews on the final domain before public launch.

GitHub Actions owns production release ordering: the PR pipeline runs lint and tests, and pushes to
`main` run tests, build the Vercel production artifact, then release it. The `main` Git deployment
is disabled in `vercel.json`; branch and pull-request previews remain enabled. Add `VERCEL_TOKEN`,
`VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` as GitHub Actions repository secrets. The token must be
scoped to the Vercel team that owns the project; Vercel CLI currently cannot use a project-scoped
token for `vercel pull`. The workflow stages each production artifact without assigning the domain,
then promotes it only if its commit is still the latest on `main`.

## Key implementation choices

- The app shell authenticates once and passes small serializable user/quota DTOs into the header.
- Recording limits are checked before capture starts and enforced again by the API.
- Transcript generation is server-owned; its default is stored on the user profile and therefore
  follows the account across devices.
- Microphone-on is device-owned and remains in local storage because hardware differs per device.
- Sharing changes save immediately and refresh the server-rendered owner view once the dialog
  closes.
- The status pages use a small CSS illustration rather than raster artwork, keeping them sharp,
  responsive, and correctly themed in both light and dark modes.
- Maintenance is backend-authoritative. Next.js checks the API before rendering and redirects with
  a server response; an SSE listener reloads already-open documents when the backend flag changes.
  The browser never receives an Upstash URL or token.

Noom is a portfolio project and is not affiliated with Loom.
